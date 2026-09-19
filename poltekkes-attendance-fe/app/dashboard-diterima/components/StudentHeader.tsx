'use client';

import React from 'react';
import { StudentTabType } from './StudentSidebar';

interface StudentHeaderProps {
  activeTab: StudentTabType;
  studentName: string;
  nimOrNrm: string;
  onOpenMobileSidebar: () => void;
  onQuickScanClick: () => void;
  activeEventsCount: number;
}

export default function StudentHeader({
  activeTab,
  studentName,
  nimOrNrm,
  onOpenMobileSidebar,
  onQuickScanClick,
  activeEventsCount,
}: StudentHeaderProps) {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'overview':
        return { title: 'Dashboard Akademik', subtitle: 'Informasi ringkas perkuliahan & kegiatan mahasiswa' };
      case 'schedule':
        return { title: 'Jadwal Perkuliahan', subtitle: 'Agenda kelas mingguan semester ganjil 2026/2027' };
      case 'attendance':
        return { title: 'Presensi & QR Scanner', subtitle: 'Pencatatan kehadiran kuliah via pemindai QR Code' };
      case 'courses':
        return { title: 'Kurikulum Mata Kuliah', subtitle: 'Daftar beban studi & silabus mata kuliah prodi Anda' };
      case 'profile':
        return { title: 'Profil Mahasiswa', subtitle: 'Data pribadi & status registrasi akademik' };
      default:
        return { title: 'Portal Mahasiswa', subtitle: 'Poltekkes Wira Husada' };
    }
  };

  const { title, subtitle } = getTabTitle();

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between transition-all">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          aria-label="Toggle Menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            {title}
          </h1>
          <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Date Display */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 border border-slate-200 text-[11px] font-semibold text-slate-600">
          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {formattedDate}
        </div>

        {/* Active Event / Scan Button */}
        {activeEventsCount > 0 ? (
          <button
            onClick={onQuickScanClick}
            className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-sm shadow-emerald-500/20 hover:from-emerald-700 hover:to-teal-700 transition animate-pulse"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            <span className="hidden sm:inline">Ada {activeEventsCount} Sesi Absen!</span>
            <span className="sm:hidden">Scan Absen</span>
          </button>
        ) : (
          <button
            onClick={onQuickScanClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100 text-xs font-bold transition"
          >
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            <span className="hidden sm:inline">Buka Scanner</span>
          </button>
        )}

        {/* User Pill */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-xs flex items-center justify-center shadow-sm">
            {studentName.substring(0, 2).toUpperCase()}
          </div>
          <div className="hidden xl:block text-left">
            <span className="text-xs font-bold text-slate-800 block leading-tight truncate max-w-[120px]">{studentName}</span>
            <span className="text-[10px] text-slate-400 font-mono">{nimOrNrm || 'Mhs'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
