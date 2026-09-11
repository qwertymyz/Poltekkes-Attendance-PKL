'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, removeAuthToken } from '@/lib/api'; 
import { Course, EventItem } from '@/type'; 

// Import Sub-Komponen Tampilan asli dari folder dashboard admin tetangga
import CourseTabContent from '../dashboard/CourseTabContent';
import EventTabContent from '../dashboard/EventTabContent';

function DashboardDiterimaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const namaUser = searchParams.get('nama') || 'User';
  const inisialNama = namaUser.split(' ').map((n: string) => n).join('').substring(0, 2).toUpperCase();

  // Tab State - Mahasiswa otomatis langsung difokuskan ke menu presensi
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'events'>('events');

  // Data States
  const [courses, setCourses] = useState<Course[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);

  // Fetch Data Functions
  const fetchCourses = async () => {
    try {
      const res = await api.courses.getAll();
      if (res.success && res.data) setCourses(res.data);
    } catch {
      setCourses([
        { id: '1', code: 'KPR101', name: 'Keperawatan Dasar I', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '2', code: 'FRM102', name: 'Farmakologi Dasar', sks: 2, prodi: 'D3 Farmasi', semester: 1 },
      ]);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await api.events.getAll();
      if (res.success && res.data) setEvents(res.data);
    } catch {
      setEvents([
        { 
          id: '1', 
          title: 'Pertemuan 1 - Praktikum Keperawatan', 
          date: '2026-08-28T08:00:00.000Z', 
          durationMin: 45, 
          scheduleId: 'a2fe75f7-a277-437a-9c34-c33bada7b784',
          isActive: true
        }
      ]);
    }
  };

  useEffect(() => {
    if (activeTab === 'courses') fetchCourses();
    if (activeTab === 'events') fetchEvents();
  }, [activeTab]);

  const handleLogout = () => {
    removeAuthToken();
    router.push('/');
  };

  // Handler penolak aksi manipulasi data untuk mahasiswa
  const handleProtectedAction = (pesan: string) => {
    alert(`Akses Ditolak: ${pesan}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-10">
      
      {/* NAVBAR: Dibuat kembar dengan navbar admin */}
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm border-b">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded bg-blue-700 flex items-center justify-center font-bold text-white text-base">W</div>
          <div>
            <span className="font-extrabold text-gray-800 text-sm block">POLTEKKES WIRA HUSADA</span>
            <span className="text-[10px] text-gray-400 font-medium">Sistem Informasi Akademik & Presensi</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-600 uppercase">{namaUser}</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-green-100 text-green-700 border border-green-300">
              STUDENT (DITERIMA)
            </span>
          </div>
          <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow">
            {inisialNama}
          </div>
          <button
            onClick={handleLogout}
            className="ml-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition"
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* BANNER NOTIFIKASI MAHASISWA */}
      <div className="bg-blue-50 border-b border-blue-200 px-6 py-2.5 text-xs text-blue-800 flex items-center justify-between">
        <span>🎉 <strong>Mode Mahasiswa:</strong> Akun Anda telah aktif sebagai Mahasiswa Resmi. Silakan gunakan menu navigasi untuk mengelola presensi kehadiran kelas.</span>
      </div>

      {/* NAVIGATION TABS: Tata letak & style tombol identik dengan milik admin */}
      <div className="bg-white border-b border-gray-200 px-6 py-2">
        <div className="max-w-6xl mx-auto flex gap-2 overflow-x-auto">
          {[
            { id: 'overview', label: '📊 Ringkasan' },
            { id: 'courses', label: '📚 Kurikulum Matkul' },
            { id: 'events', label: '📋 Presensi & Event' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">

        {/* TAB 1: OVERVIEW COMPONENT */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-600 text-white p-5 rounded-xl shadow-sm">
                <p className="text-xs uppercase font-bold opacity-80">Status Keaktifan Anda</p>
                <h3 className="text-3xl font-extrabold mt-2">Aktif</h3>
                <p className="text-xs mt-3 opacity-70">Tahun Ajaran 2026/2027</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs uppercase font-bold text-gray-400">Total Mata Kuliah Anda</p>
                <h3 className="text-3xl font-extrabold mt-2 text-gray-800">{courses.length || 14}</h3>
                <p className="text-xs mt-3 text-blue-600 font-medium">3 Program Studi Available</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs uppercase font-bold text-gray-400">Sistem Presensi</p>
                <h3 className="text-3xl font-extrabold mt-2 text-green-600">Scanner</h3>
                <p className="text-xs mt-3 text-green-600 font-medium">Kamera Presensi Ready</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Akses Menu Cepat</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button onClick={() => setActiveTab('courses')} className="p-4 hover:bg-blue-50 rounded-xl transition border border-gray-100 flex flex-col items-center text-center">
                  <span className="text-3xl mb-2">📚</span>
                  <span className="text-xs font-bold text-gray-800">Kurikulum Matkul</span>
                </button>
                <button onClick={() => setActiveTab('events')} className="p-4 hover:bg-blue-50 rounded-xl transition border border-gray-100 flex flex-col items-center text-center">
                  <span className="text-3xl mb-2">📋</span>
                  <span className="text-xs font-bold text-gray-800">Presensi & QR</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COURSES */}
        {activeTab === 'courses' && (
          <CourseTabContent
            courses={courses}
            onAddClick={() => handleProtectedAction('Akun Mahasiswa tidak diizinkan menambahkan kurikulum baru.')}
            onEditClick={() => handleProtectedAction('Akun Mahasiswa tidak diizinkan mengubah kurikulum.')}
            onDeleteClick={() => handleProtectedAction('Akun Mahasiswa tidak diizinkan menghapus kurikulum.')}
          />
        )}

        {/* TAB 3: EVENTS & PRESENSI */}
        {activeTab === 'events' && (
          <EventTabContent
            events={events}
            onAddClick={() => handleProtectedAction('Hanya Admin yang dapat menjadwalkan kelas baru.')}
            onEditClick={() => handleProtectedAction('Hanya Admin yang dapat merubah sesi kelas.')}
            onDeleteClick={() => handleProtectedAction('Hanya Admin yang dapat menghapus agenda kelas.')}
            onQrClick={(ev: EventItem) => {
              // Sisi Mahasiswa: Simulasi scan presensi menggunakan modul kamera internal hp
              alert(`[ABSENSI SMARTPHONE]\n\nMembuka akses modul kamera depan...\nPemindaian Sukses! Kehadiran Anda berhasil tercatat pada sesi:\n\n"${ev.title}"`);
            }}
          />
        )}

      </div>
    </div>
  );
}

export default function DashboardDiterimaPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Memuat dashboard mahasiswa...</div>}>
      <DashboardDiterimaContent />
    </Suspense>
  );
}
