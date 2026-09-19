'use client';

import React from 'react';
import { Student } from '@/type';

interface StudentProfileTabProps {
  student: Student | null;
  studentName: string;
  onLogout: () => void;
}

export default function StudentProfileTab({
  student,
  studentName,
  onLogout,
}: StudentProfileTabProps) {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>👤</span> Profil Akademik Mahasiswa
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Data identitas resmi mahasiswa terdaftar di Politeknik Kesehatan Wira Husada.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black border border-emerald-300">
          TERDAFTAR RESMI
        </span>
      </div>

      {/* Main Profile Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100">
          <div className="h-24 w-24 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-3xl flex items-center justify-center shadow-lg shadow-blue-500/20 ring-4 ring-blue-50 shrink-0">
            {studentName.substring(0, 2).toUpperCase()}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h3 className="text-xl font-black text-slate-900">{studentName}</h3>
            <p className="text-xs font-mono font-bold text-blue-600">
              NIM: {student?.nim || student?.nrm || 'Belum Digenerate'}
            </p>
            <p className="text-xs text-slate-500 font-medium">
              Program Studi: <strong className="text-slate-800">{student?.prodiSelected || 'D3 Keperawatan'}</strong>
            </p>
            <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                T.A. {student?.tahunAjaran || '2026/2027'}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                Jenis Kelamin: {student?.gender === 'MALE' ? 'Laki-laki' : 'Perempuan'}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nomor Registrasi Mahasiswa (NRM)</span>
            <span className="text-sm font-black font-mono text-slate-800 mt-1 block">{student?.nrm || '-'}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nomor Induk Mahasiswa (NIM)</span>
            <span className="text-sm font-black font-mono text-slate-800 mt-1 block">{student?.nim || student?.nrm || '-'}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tempat, Tanggal Lahir</span>
            <span className="text-sm font-bold text-slate-800 mt-1 block">
              {student?.birthPlace || '-'}, {student?.birthDate ? new Date(student.birthDate).toLocaleDateString('id-ID') : '-'}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nomor Telepon / WhatsApp</span>
            <span className="text-sm font-bold font-mono text-slate-800 mt-1 block">{student?.phoneNumber || '-'}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status Registrasi</span>
            <span className="text-sm font-bold text-emerald-600 mt-1 block">{student?.status || 'REGISTERED'}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sistem Akun</span>
            <span className="text-sm font-bold text-slate-800 mt-1 block">SIAKAD DIGITS Mahasiswa</span>
          </div>
        </div>

        {/* Security / Action */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">Sesi login aktif melalui otentikasi JWT.</span>
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition cursor-pointer"
          >
            Keluar dari Akun
          </button>
        </div>
      </div>
    </div>
  );
}
