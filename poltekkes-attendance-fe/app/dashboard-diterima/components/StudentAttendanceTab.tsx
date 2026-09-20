'use client';

import React, { useState, useRef, useEffect } from 'react';
import { EventItem, AttendanceRecord } from '@/type';
import { api } from '@/lib/api';

interface StudentAttendanceTabProps {
  events: EventItem[];
  attendances: AttendanceRecord[];
  loading: boolean;
  onRefresh: () => void;
}

export default function StudentAttendanceTab({
  events,
  attendances,
  loading,
  onRefresh,
}: StudentAttendanceTabProps) {
  // Scanner state
  const [showScannerModal, setShowScannerModal] = useState<boolean>(false);
  const [activeCamera, setActiveCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showInactiveList, setShowInactiveList] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<any>(null);

  // Update current time every 10 seconds to auto-transition expired sessions
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Helper cek apakah sesi masih dalam durasi waktu aktif
  const isEventActive = (ev: EventItem) => {
    if (!ev.isActive) return false;
    const startTime = new Date(ev.date).getTime();
    const endTime = startTime + (ev.durationMin || 30) * 60 * 1000;
    return currentTime <= endTime;
  };

  const getRemainingTimeText = (ev: EventItem) => {
    const startTime = new Date(ev.date).getTime();
    const endTime = startTime + (ev.durationMin || 30) * 60 * 1000;
    const diffMs = endTime - currentTime;
    if (diffMs <= 0) return 'Waktu Habis';
    const diffMin = Math.ceil(diffMs / 60000);
    if (diffMin >= 60) {
      const hours = Math.floor(diffMin / 60);
      const mins = diffMin % 60;
      return `${hours} jam ${mins > 0 ? `${mins} mnt` : ''} tersisa`;
    }
    return `${diffMin} menit tersisa`;
  };

  // Pisahkan sesi aktif dan sesi tidak aktif / berakhir
  const activeEvents = events.filter(isEventActive);
  const inactiveEvents = events.filter((e) => !isEventActive(e));

  // Stop camera helper
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    setActiveCamera(false);
  };

  // Close scanner modal cleanup
  const handleCloseScanner = () => {
    stopCamera();
    setShowScannerModal(false);
    setCameraError(null);
    setScanMessage(null);
    setManualCode('');
  };

  // Start Camera Stream
  const startCamera = async () => {
    setCameraError(null);
    setScanMessage(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser tidak mendukung akses kamera HTML5.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
      }
      setActiveCamera(true);

      // Start Barcode detection loop
      initBarcodeScanner();
    } catch (err: any) {
      setActiveCamera(false);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Izin akses kamera ditolak. Silakan izinkan akses kamera di browser Anda atau gunakan input token manual.'
          : err.message || 'Gagal menyalakan kamera.'
      );
    }
  };

  // Barcode Detection via native BarcodeDetector if available
  const initBarcodeScanner = () => {
    if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
      try {
        const barcodeDetector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        scanIntervalRef.current = setInterval(async () => {
          if (videoRef.current && videoRef.current.readyState >= 2) {
            try {
              const barcodes = await barcodeDetector.detect(videoRef.current);
              if (barcodes && barcodes.length > 0) {
                const rawValue = barcodes[0].rawValue;
                if (rawValue) {
                  stopCamera();
                  handleProcessScanResult(rawValue);
                }
              }
            } catch {
              // frame detection pass
            }
          }
        }, 500);
      } catch {
        // BarcodeDetector not fully initialized
      }
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Process raw text or QR content to find eventId
  const handleProcessScanResult = async (rawInput: string) => {
    let eventId = rawInput.trim();

    // Check if raw input is JSON format: {"eventId":"...", "title":"..."}
    try {
      const parsed = JSON.parse(rawInput);
      if (parsed.eventId) {
        eventId = parsed.eventId;
      }
    } catch {
      // Not JSON, check if contains UUID
      const uuidMatch = rawInput.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/);
      if (uuidMatch) {
        eventId = uuidMatch[0];
      }
    }

    if (!eventId) {
      setScanMessage({ type: 'error', text: 'Format QR Code tidak valid atau tidak memuat ID Event.' });
      return;
    }

    await submitAttendance(eventId);
  };

  // Submit attendance to backend API
  const submitAttendance = async (eventId: string) => {
    setIsSubmitting(true);
    setScanMessage(null);
    setNotification(null);

    try {
      const res = await api.attendances.scan(eventId);
      if (res.success) {
        const successMsg = res.message || 'Presensi kehadiran Anda berhasil dicatat!';
        setScanMessage({
          type: 'success',
          text: successMsg,
        });
        setNotification({
          type: 'success',
          text: successMsg,
        });
        onRefresh();
        // Auto close after 3 seconds
        setTimeout(() => {
          handleCloseScanner();
        }, 3000);
      } else {
        const errMsg = (res as any).message || 'Gagal melakukan presensi.';
        setScanMessage({
          type: 'error',
          text: errMsg,
        });
        setNotification({
          type: 'error',
          text: errMsg,
        });
      }
    } catch (err: any) {
      const errMsg = err.message || 'Terjadi kesalahan saat memproses presensi.';
      setScanMessage({
        type: 'error',
        text: errMsg,
      });
      setNotification({
        type: 'error',
        text: errMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Direct Attendance for an Active Event
  const handleQuickAttendance = async (event: EventItem) => {
    if (!confirm(`Konfirmasi kehadiran untuk sesi:\n"${event.title}"?`)) return;
    await submitAttendance(event.id);
  };

  return (
    <div className="space-y-6">
      {/* Feedback Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs font-bold transition shadow-xs ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-lg">{notification.type === 'success' ? '🎉' : '⚠️'}</span>
            <span>{notification.text}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600 font-bold px-2 py-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-100/80 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wide mb-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Sistem Presensi Digital
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>📷</span> Presensi Kuliah & Scan QR
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Pindai QR Code yang ditampilkan oleh Dosen di kelas atau gunakan tombol presensi instan pada sesi aktif.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowScannerModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            Buka Scanner Kamera
          </button>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
            title="Refresh Data"
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* 1. Sesi Presensi Aktif (Realtime Active Events) */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              Sesi Perkuliahan Terbuka Saat Ini
            </h3>
            <p className="text-xs text-slate-500">
              Sesi absensi yang sedang dibuka oleh dosen pengampu. Klik tombol untuk langsung presensi.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs font-bold">
            {activeEvents.length} Sesi Aktif
          </span>
        </div>

        {activeEvents.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-2">
            <span className="text-3xl block">⏳</span>
            <p className="text-sm font-bold text-slate-700">Belum Ada Sesi Presensi yang Terbuka</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Dosen belum membuka sesi absensi untuk kelas saat ini atau seluruh sesi perkuliahan telah berakhir.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeEvents.map((ev) => {
              // Check if already attended
              const alreadyScanned = attendances.some((a) => a.eventId === ev.id);

              return (
                <div
                  key={ev.id}
                  className="p-5 rounded-2xl border border-emerald-300 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-mono text-[10px] font-extrabold uppercase">
                        Sesi Aktif
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md flex items-center gap-1">
                        ⏱ {getRemainingTimeText(ev)}
                      </span>
                    </div>

                    <h4 className="text-base font-black text-slate-900 leading-snug">
                      {ev.title}
                    </h4>

                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>Tanggal: {new Date(ev.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      <span className="text-slate-400 font-mono text-[11px]">Durasi: {ev.durationMin} Menit</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-emerald-100 flex items-center justify-between gap-3">
                    {alreadyScanned ? (
                      <div className="w-full py-2.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold text-center flex items-center justify-center gap-1.5 border border-emerald-300">
                        <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        Anda Sudah Hadir pada Sesi Ini
                      </div>
                    ) : (
                      <button
                        onClick={() => handleQuickAttendance(ev)}
                        disabled={isSubmitting}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Presensi Kehadiran Sekarang
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Sesi Perkuliahan Tidak Aktif / Berakhir */}
      {inactiveEvents.length > 0 && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-700 flex items-center gap-2">
                <span>🔒</span> Sesi Perkuliahan Tidak Aktif / Telah Berakhir
              </h3>
              <p className="text-xs text-slate-400">
                Sesi absensi yang durasi waktunya telah habis atau dinonaktifkan dosen.
              </p>
            </div>
            <button
              onClick={() => setShowInactiveList(!showInactiveList)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-xs font-bold transition flex items-center gap-1 cursor-pointer"
            >
              <span>{inactiveEvents.length} Sesi Selesai</span>
              <span>{showInactiveList ? '▲ Sembunyikan' : '▼ Tampilkan'}</span>
            </button>
          </div>

          {showInactiveList && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inactiveEvents.map((ev) => {
                const alreadyScanned = attendances.some((a) => a.eventId === ev.id);
                return (
                  <div
                    key={ev.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 shadow-2xs flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-600 font-mono text-[10px] font-extrabold uppercase">
                          Sesi Tidak Aktif / Berakhir
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          Durasi: {ev.durationMin} Menit
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-slate-700 leading-snug">
                        {ev.title}
                      </h4>

                      <p className="text-xs text-slate-500 font-medium">
                        Tanggal: {new Date(ev.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                      {alreadyScanned ? (
                        <div className="w-full py-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-extrabold text-center flex items-center justify-center gap-1.5 border border-emerald-200">
                          <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          Kehadiran Anda Tercatat (Sesi Selesai)
                        </div>
                      ) : (
                        <div className="w-full py-2.5 rounded-xl bg-slate-200/70 text-slate-500 text-xs font-bold text-center flex items-center justify-center gap-1.5 border border-slate-300/60">
                          <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          Waktu Presensi Selesai
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. Riwayat Presensi Mahasiswa (Personal Attendance Log) */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span>📋</span> Riwayat Kehadiran Perkuliahan Saya
            </h3>
            <p className="text-xs text-slate-500">
              Daftar rekapitulasi waktu presensi yang telah Anda catatkan dalam sistem.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600">
            Total Hadir: <strong className="text-emerald-600">{attendances.length}</strong>
          </span>
        </div>

        {attendances.length === 0 ? (
          <div className="py-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-2">
            <span className="text-3xl block">📝</span>
            <p className="text-sm font-bold text-slate-700">Belum Ada Riwayat Presensi</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Anda belum pernah melakukan presensi kelas. Gunakan tombol Scanner di atas saat sesi perkuliahan berlangsung.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">No</th>
                  <th className="py-3 px-4">Sesi Mata Kuliah / Event</th>
                  <th className="py-3 px-4">Waktu Presensi</th>
                  <th className="py-3 px-4">Status Kehadiran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {attendances.map((att, idx) => {
                  const scanDate = new Date(att.scannedAt);
                  const formattedTime = scanDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                  const formattedDay = scanDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

                  return (
                    <tr key={att.id || idx} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {att.event?.title || 'Sesi Perkuliahan'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800">{formattedTime} WIB</span>
                          <span className="text-[10px] text-slate-400">{formattedDay}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <svg className="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          Hadir Tepat Waktu
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SCANNER MODAL (CAMERA + MANUAL TOKEN INPUT) */}
      {/* ========================================================================= */}
      {showScannerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black">
                  📷
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">Pemindai QR Code Presensi</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Arahkan kamera ke QR Code dosen di kelas</p>
                </div>
              </div>
              <button
                onClick={handleCloseScanner}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto">
              {/* Camera Viewport / Frame */}
              <div className="relative rounded-2xl bg-slate-900 aspect-4/3 overflow-hidden flex flex-col items-center justify-center border-2 border-dashed border-slate-700">
                {activeCamera ? (
                  <>
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      autoPlay
                      muted
                      playsInline
                    />
                    {/* Viewfinder Reticle with Laser Animation */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-56 h-56 border-2 border-emerald-400/90 rounded-2xl relative shadow-lg">
                        {/* Corners */}
                        <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-500 rounded-tl"></div>
                        <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-500 rounded-tr"></div>
                        <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-500 rounded-bl"></div>
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-500 rounded-br"></div>
                        {/* Scanning Laser Line */}
                        <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent absolute top-1/2 -translate-y-1/2 animate-pulse shadow-md shadow-emerald-400"></div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-6 space-y-3 text-white">
                    <div className="h-14 w-14 rounded-2xl bg-slate-800 text-slate-300 flex items-center justify-center mx-auto text-2xl">
                      📷
                    </div>
                    <div>
                      <p className="text-sm font-bold">Kamera Belum Aktif</p>
                      <p className="text-xs text-slate-400 max-w-xs mt-1">
                        Nyalakan webcam atau kamera perangkat Anda untuk mulai memindai QR Code presensi.
                      </p>
                    </div>
                    <button
                      onClick={startCamera}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold shadow-md transition cursor-pointer"
                    >
                      Nyalakan Kamera Sekarang
                    </button>
                  </div>
                )}
              </div>

              {/* Camera Error Message */}
              {cameraError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <span>⚠️</span> Tidak Dapat Membuka Kamera
                  </p>
                  <p className="text-[11px] leading-relaxed">{cameraError}</p>
                </div>
              )}

              {/* Scan Feedback Result Banner */}
              {scanMessage && (
                <div
                  className={`p-4 rounded-xl border text-xs font-bold flex items-center gap-3 ${
                    scanMessage.type === 'success'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}
                >
                  <span className="text-xl">{scanMessage.type === 'success' ? '🎉' : '❌'}</span>
                  <span>{scanMessage.text}</span>
                </div>
              )}

              {/* Alternative: Manual Input ID Event / Token QR */}
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Atau Masukkan Kode Presensi / ID Event Secara Manual:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Contoh: a2fe75f7-a277-437a-9c34-..."
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition"
                  />
                  <button
                    onClick={() => handleProcessScanResult(manualCode)}
                    disabled={isSubmitting || !manualCode.trim()}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-bold transition whitespace-nowrap cursor-pointer"
                  >
                    {isSubmitting ? 'Memproses...' : 'Kirim Presensi'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  Tip: Anda juga bisa menyalin teks link atau string ID dari barcode dosen jika perangkat Anda tidak memiliki kamera.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              {activeCamera ? (
                <button
                  onClick={stopCamera}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer"
                >
                  Matikan Kamera
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">Status Kamera: Standby</span>
              )}
              <button
                onClick={handleCloseScanner}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
