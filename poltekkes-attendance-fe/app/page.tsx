'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DUMMY_MAHASISWA, DUMMY_PEGAWAI } from './data/data';
import { api, removeAuthToken } from '../lib/api';

export default function HalamanUtamaLogin() {
  const router = useRouter();
  const [role, setRole] = useState<'mahasiswa' | 'pegawai'>('mahasiswa');
  const [inputIdentifier, setInputIdentifier] = useState(''); // Sekarang diisi Email untuk keduanya
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.auth.login(inputIdentifier, password);
      if (res.success && res.data?.user) {
        const user = res.data.user;
        const userName = user.student?.fullName || user.admin?.fullName || user.email;
        alert(`Login Sukses! Selamat datang ${userName}`);

        if (user.role === 'ADMIN' || user.student?.status === 'REGISTERED' || user.student?.status === 'VERIFIED') {
          router.push(`/dashboard?nama=${encodeURIComponent(userName)}`);
        } else {
          router.push(`/dashboard-pendaftaran?nama=${encodeURIComponent(userName)}&email=${encodeURIComponent(user.email)}`);
        }
        return;
      }
    } catch (err: any) {
      console.warn('API auth failed, trying local fallback:', err.message);
    } finally {
      setLoading(false);
    }

    // Fallback: Local dummy validation if backend is unavailable or using local mock credentials
    if (role === 'mahasiswa') {
      const mhsCocok = DUMMY_MAHASISWA.find(
        (mhs) => mhs.email === inputIdentifier && mhs.password === password
      );

      if (mhsCocok) {
        removeAuthToken();
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify({ email: mhsCocok.email, role: 'STUDENT', name: mhsCocok.nama }));
        }
        alert(`Login Sukses! Selamat datang ${mhsCocok.nama}`);
        if (mhsCocok.status === 'Diterima') {
          router.push(`/dashboard?nama=${encodeURIComponent(mhsCocok.nama)}`);
        } else {
          router.push(`/dashboard-pendaftaran?nama=${encodeURIComponent(mhsCocok.nama)}&email=${encodeURIComponent(mhsCocok.email)}`);
        }
      } else {
        alert('Email atau Password Mahasiswa salah!');
      }
    } else {
      const pegawaiCocok = DUMMY_PEGAWAI.find(
        (peg) => peg.email === inputIdentifier && peg.password === password
      );

      if (pegawaiCocok) {
        removeAuthToken();
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify({ email: pegawaiCocok.email, role: 'ADMIN', name: pegawaiCocok.nama }));
        }
        alert(`Login Sukses! Selamat datang ${pegawaiCocok.nama}`);
        router.push(`/dashboard?nama=${encodeURIComponent(pegawaiCocok.nama)}`);
      } else {
        alert('Email atau Password Pegawai salah!');
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">
      <div className="grid w-full grid-cols-1 lg:grid-cols-2">
        
        {/* KOLOM KIRI: Banner Nuansa Kampus */}
        <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-800 to-blue-600 p-12 text-white">
          <div className="flex items-center gap-3" suppressHydrationWarning translate="no">
            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center font-bold text-blue-700" suppressHydrationWarning>W</div>
            <h1 className="text-sm font-bold tracking-wide" suppressHydrationWarning>Poltekkes Wira Husada Nusantara</h1>
          </div>
          <div className="my-auto max-w-sm space-y-4">
            <h2 className="text-4xl font-extrabold leading-tight">Sistem Informasi Akademik</h2>
            <p className="text-blue-100 text-sm">Silakan gunakan akun yang telah terdaftar untuk masuk ke lingkungan akademik digital kampus.</p>
          </div>
          <div className="text-xs opacity-60">© 2026 Poltekkes WHN Malang. All rights reserved.</div>
        </div>

        {/* KOLOM KANAN: Bagian Form Login Utama */}
        <div className="flex items-center justify-center bg-white p-8 sm:p-16">
          <div className="w-full max-w-md space-y-8">
            
            <div className="text-center lg:text-left">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">Selamat Datang di Portal SIAKAD</h2>
              <p className="mt-1 text-sm text-gray-500">Silakan masuk dengan akun SSO Anda</p>
            </div>

            {/* NAVIGASI TOMBOL PILIHAN */}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => { setRole('mahasiswa'); setInputIdentifier(''); }}
                className={`rounded-md py-2 text-sm font-medium transition ${
                  role === 'mahasiswa' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Mahasiswa
              </button>
              <button
                type="button"
                onClick={() => { setRole('pegawai'); setInputIdentifier(''); }}
                className={`rounded-md py-2 text-sm font-medium transition ${
                  role === 'pegawai' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Pegawai
              </button>
            </div>

            {/* FIELD INPUT FORM */}
            <form className="space-y-5" onSubmit={handleLogin}>
              <div>
                {/* 🌟 UBAH DI SINI: Label diganti menjadi Alamat Email untuk kedua role */}
                <label className="block text-sm font-semibold text-gray-700">
                  {role === 'mahasiswa' ? 'Alamat Email Mahasiswa / Calon Siswa' : 'Alamat Email Pegawai'}
                </label>
                <input
                  type="email" // 🌟 UBAH DI SINI: Selalu bertipe email
                  required
                  value={inputIdentifier}
                  onChange={(e) => setInputIdentifier(e.target.value)}
                  // 🌟 UBAH DI SINI: Placeholder disesuaikan
                  placeholder={role === 'mahasiswa' ? 'Masukkan email pendaftaran Anda' : 'Masukkan email resmi pegawai'}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700">Kata Sandi</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi akun"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm transition"
                />
              </div>

              <div className="text-right">
                <a href="#" className="text-xs font-semibold text-red-600 hover:underline">Lupa Kata Sandi?</a>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition"
              >
                Masuk
              </button>

              {/* MENU LAINNYA */}
              <div className="pt-4 border-t border-gray-200 mt-6 space-y-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Menu Lainnya</p>
                <button
                  type="button"
                  onClick={() => router.push('/register')}
                  className="w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2.5 text-xs font-bold text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-400 transition text-center"
                >
                  Registrasi Siswa Baru
                </button>
                <button
                  type="button"
                  className="w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2.5 text-xs font-bold text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-400 transition text-center"
                >
                  Hubungi Helpdesk
                </button>
              </div>
            </form>

          </div>
        </div>

      </div>
    </div>
  );
}
