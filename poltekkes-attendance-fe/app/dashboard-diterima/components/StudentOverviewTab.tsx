'use client';

import React from 'react';
import { Schedule, Course, EventItem, AttendanceRecord, Student } from '@/type';
import { StudentTabType } from './StudentSidebar';

interface StudentOverviewTabProps {
  student: Student | null;
  studentName: string;
  schedules: Schedule[];
  courses: Course[];
  events: EventItem[];
  attendances: AttendanceRecord[];
  onNavigateTab: (tab: StudentTabType) => void;
  onOpenScanner: () => void;
}

export default function StudentOverviewTab({
  student,
  studentName,
  schedules,
  courses,
  events,
  attendances,
  onNavigateTab,
  onOpenScanner,
}: StudentOverviewTabProps) {
  // Day of week mapping
  const daysMap: Record<number, string> = {
    0: 'SUNDAY',
    1: 'MONDAY',
    2: 'TUESDAY',
    3: 'WEDNESDAY',
    4: 'THURSDAY',
    5: 'FRIDAY',
    6: 'SATURDAY',
  };

  const todayIndex = new Date().getDay();
  const todayDayEnum = daysMap[todayIndex];

  // Filter schedules for today
  const todaySchedules = schedules.filter(
    (s) => s.day?.toUpperCase() === todayDayEnum
  );

  // Active attendance sessions (hanya yang aktif dan durasi belum habis)
  const isEventActive = (e: EventItem) => {
    if (!e.isActive) return false;
    const endTime = new Date(e.date).getTime() + (e.durationMin || 30) * 60 * 1000;
    return Date.now() <= endTime;
  };

  const activeEvents = events.filter(isEventActive);

  // Total SKS calculation
  const totalSKS = courses.reduce((acc, c) => acc + (c.sks || 0), 0);

  // Attendance rate estimation
  const totalEventsCount = events.length;
  const myAttendancesCount = attendances.length;
  const attendanceRate = totalEventsCount > 0 
    ? Math.min(100, Math.round((myAttendancesCount / totalEventsCount) * 100))
    : 100;

  return (
    <div className="space-y-6">
      {/* 1. Hero Welcome Banner (DIGITS Styled) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl shadow-blue-900/15">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-10 w-48 h-48 rounded-full bg-indigo-500/20 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-md border border-white/20">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
              Portal Akademik Mahasiswa Aktif
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              Halo, {studentName}! 👋
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed font-normal">
              Selamat datang di portal akademik <strong>DIGITS Poltekkes</strong>. Cek jadwal perkuliahan hari ini dan pastikan presensi kehadiran Anda tercatat tepat waktu.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-blue-200">
              <span>Prodi: <strong className="text-white">{student?.prodiSelected || 'D3 Keperawatan'}</strong></span>
              <span>•</span>
              <span>NIM: <strong className="text-white font-mono">{student?.nim || student?.nrm || '-'}</strong></span>
              <span>•</span>
              <span>Semester: <strong className="text-white">1 (Ganjil)</strong></span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <button
              onClick={onOpenScanner}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-lg shadow-emerald-500/30 transition transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              Scan Presensi QR
            </button>
            <button
              onClick={() => onNavigateTab('schedule')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs backdrop-blur-md border border-white/20 transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Lihat Kalender Kuliah
            </button>
          </div>
        </div>
      </div>

      {/* 2. Active Session Alert (If any) */}
      {activeEvents.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-emerald-500/20 shrink-0">
              <span className="animate-bounce">📢</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-emerald-900 uppercase tracking-wide">
                  Sesi Presensi Sedang Dibuka Dosen
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-300">
                  {activeEvents.length} Sesi Terbuka
                </span>
              </div>
              <p className="text-xs text-emerald-800 font-medium mt-0.5">
                {activeEvents[0].title} — Segera lakukan scan QR sebelum durasi sesi habis.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('attendance')}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition whitespace-nowrap cursor-pointer"
          >
            Buka Menu Presensi →
          </button>
        </div>
      )}

      {/* 3. Metric KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Kehadiran */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tingkat Kehadiran</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{attendanceRate}%</span>
            <span className="text-xs font-semibold text-emerald-600">({myAttendancesCount} Hadir)</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Target minimal kelulusan: 75%</p>
        </div>

        {/* Card 2: Total SKS */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Beban SKS</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{totalSKS || 18}</span>
            <span className="text-xs font-semibold text-slate-500">SKS</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Semester Ganjil 2026/2027</p>
        </div>

        {/* Card 3: Mata Kuliah */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mata Kuliah</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{courses.length || 7}</span>
            <span className="text-xs font-semibold text-slate-500">Mata Kuliah</span>
          </div>
          <p className="text-[11px] text-purple-600 font-medium mt-2">Kurikulum Terverifikasi</p>
        </div>

        {/* Card 4: Kelas Hari Ini */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kelas Hari Ini</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{todaySchedules.length}</span>
            <span className="text-xs font-semibold text-slate-500">Sesi Kuliah</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {todaySchedules.length > 0 ? 'Siapkan diri untuk perkuliahan' : 'Tidak ada kelas hari ini'}
          </p>
        </div>
      </div>

      {/* 4. Jadwal Hari Ini Section */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span>📅</span> Jadwal Perkuliahan Hari Ini
            </h3>
            <p className="text-xs text-slate-500">
              Daftar mata kuliah yang terjadwal untuk hari ini
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('schedule')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer"
          >
            Lihat Jadwal Lengkap (1 Minggu) →
          </button>
        </div>

        {todaySchedules.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
            <span className="text-4xl mb-2 block">🏖️</span>
            <p className="text-sm font-bold text-slate-700">Tidak Ada Jadwal Kuliah Hari Ini</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Anda tidak memiliki jam perkuliahan yang terjadwal pada hari ini. Silakan periksa tab Jadwal Kuliah untuk melihat agenda hari lainnya.
            </p>
            <button
              onClick={() => onNavigateTab('schedule')}
              className="mt-4 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition shadow-2xs cursor-pointer"
            >
              Cek Kalender Mingguan
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {todaySchedules.map((sch) => (
              <div
                key={sch.id}
                className="p-4 rounded-2xl border border-slate-200/80 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/30 transition flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-blue-600 px-2 py-0.5 rounded-md bg-blue-100/60">
                      {sch.course?.code || 'KULIAH'}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-900 mt-1.5">
                      {sch.course?.name || 'Mata Kuliah'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Dosen: <strong className="text-slate-700 font-semibold">{sch.lecturer || '-'}</strong>
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-mono text-[11px] font-bold">
                    {sch.startTime} - {sch.endTime} WIB
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1 font-medium">
                    <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Ruangan: <strong className="text-slate-800">{sch.room}</strong>
                  </span>
                  <span className="text-[11px] font-bold text-indigo-600">
                    {sch.course?.sks || 2} SKS
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Quick Shortcuts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigateTab('schedule')}
          className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-blue-500 hover:shadow-md transition text-left group cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition">
            📅
          </div>
          <h4 className="text-sm font-black text-slate-900">Jadwal Kuliah Mingguan</h4>
          <p className="text-xs text-slate-500 mt-1">Lihat susunan waktu perkuliahan dari Senin hingga Sabtu.</p>
        </button>

        <button
          onClick={() => onNavigateTab('attendance')}
          className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-500 hover:shadow-md transition text-left group cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition">
            📷
          </div>
          <h4 className="text-sm font-black text-slate-900">Scanner & Riwayat Absen</h4>
          <p className="text-xs text-slate-500 mt-1">Pindai barcode QR dosen untuk mencatat kehadiran Anda.</p>
        </button>

        <button
          onClick={() => onNavigateTab('courses')}
          className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-purple-500 hover:shadow-md transition text-left group cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition">
            📚
          </div>
          <h4 className="text-sm font-black text-slate-900">Katalog Mata Kuliah</h4>
          <p className="text-xs text-slate-500 mt-1">Daftar kurikulum, bobot SKS, dan silabus program studi.</p>
        </button>
      </div>
    </div>
  );
}
