'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, removeAuthToken } from '../lib/api';

export default function HalamanUtamaLogin() {
  const router = useRouter();
  const [role, setRole] = useState<'mahasiswa' | 'pegawai'>('mahasiswa');
  const [inputIdentifier, setInputIdentifier] = useState(''); 
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

       try {
      // 1. Hit API ke Database Asli
      const res = await api.auth.login(inputIdentifier, password);
      
      // Ambil objek payload data secara presisi dari wrapper response
      const targetPayload = res?.data;

      // KOREKSI KONDISI: Pastikan targetPayload dan targetPayload.user dievaluasi dengan benar
      if (targetPayload && targetPayload.user) {
        const user = targetPayload.user;
        const token = targetPayload.token; // String token JWT terambil aman di sini

        // Validasi: Cegah akun Pegawai/Admin login di tab Mahasiswa, dan sebaliknya
        if (role === 'mahasiswa' && user.role !== 'STUDENT') {
          removeAuthToken();
          alert('Akun ini bukan akun mahasiswa! Akun Anda terdaftar sebagai Pegawai/Admin. Silakan pilih tab Pegawai untuk masuk.');
          return;
        }

        if (role === 'pegawai' && user.role !== 'ADMIN') {
          removeAuthToken();
          alert('Akun ini bukan akun pegawai! Akun Anda terdaftar sebagai Mahasiswa. Silakan pilih tab Mahasiswa untuk masuk.');
          return;
        }

        const userName = user.student?.fullName || user.admin?.fullName || user.email;

        // 2. Simpan Sesi Login di Browser (LocalStorage & Cookies)
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify({ 
            email: user.email, 
            role: user.role, 
            name: userName 
          }));

          // MENYIMPAN COOKIE: Dijalankan tanpa kata kunci '; Secure' agar terbaca mulus di http://localhost:3001
          if (token) {
            document.cookie = `session_token=${token}; path=/; max-age=86400; SameSite=Lax`;
            document.cookie = `user_role=${user.role}; path=/; max-age=86400; SameSite=Lax`;
          }
        }

        alert(`Login Sukses! Selamat datang ${userName}`);


        // 3. PENGKONDISIAN PENGALIHAN RUTE BERDASARKAN STATUS
        if (user.role === 'ADMIN') {
          router.push(`/dashboard?nama=${encodeURIComponent(userName)}`);
        } else if (user.student?.status === 'REGISTERED') {
          router.push(`/dashboard-diterima?nama=${encodeURIComponent(userName)}`);
        } else {
          router.push(`/dashboard-pendaftaran?nama=${encodeURIComponent(userName)}&email=${encodeURIComponent(user.email)}`);
        }
        return;
      } else {
        alert(res?.message || 'Email atau Password salah!');
      }
    } catch (err: any) {
      alert(`Login gagal: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">
      <div className="grid w-full grid-cols-1 lg:grid-cols-2">
        
        {/* KOLOM KIRI: Banner Nuansa Kampus */}
        <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-800 to-blue-600 p-12 text-white">
          <div className="flex items-center gap-3" suppressHydrationWarning translate="no">
            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center font-bold text-blue-700">W</div>
            <h1 className="text-sm font-bold tracking-wide">Poltekkes Wira Husada Nusantara</h1>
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
                <label className="block text-sm font-semibold text-gray-700">
                  {role === 'mahasiswa' ? 'Alamat Email Mahasiswa / Calon Siswa' : 'Alamat Email Pegawai'}
                </label>
                <input
                  type="email"
                  required
                  value={inputIdentifier}
                  onChange={(e) => setInputIdentifier(e.target.value)}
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
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {loading ? 'Memproses Masuk...' : 'Masuk'}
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
