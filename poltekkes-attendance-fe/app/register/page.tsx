'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';

export default function RegisterPoltekkes() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // State untuk menyimpan data form sesuai properti yang kamu minta
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phoneNumber: '',
    birthPlace: '',
    birthDate: '',
    gender: '',
    prodiSelected: '',
    tahunAjaran: '2026/2027', // Kita set default tahun ajaran saat ini
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Map gender option to backend Gender enum ('MALE' | 'FEMALE')
      const genderMapped = formData.gender === 'Laki-laki' || formData.gender === 'MALE' ? 'MALE' : 'FEMALE';
      
      const res = await api.students.create({
        ...formData,
        gender: genderMapped,
      });

      if (res.success) {
        alert('Registrasi berhasil! Silakan masuk dengan akun pendaftaran Anda.');
        router.push('/');
        return;
      } else {
        alert(res.message || 'Registrasi gagal.');
      }
    } catch (err: any) {
      console.error('API registration error:', err.message);
      alert(`Pendaftaran gagal: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div suppressHydrationWarning className="flex min-h-screen bg-gray-50 text-gray-900 font-sans">
      <div className="grid w-full grid-cols-1 lg:grid-cols-2">
        
        {/* KOLOM KIRI: Banner Kampus */}
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-blue-800 to-blue-600 p-12 text-white lg:flex">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center font-bold text-blue-700">W</div>
            <div>
              <p className="text-xs font-semibold uppercase opacity-80">Penerimaan Mahasiswa Baru</p>
              <h1 className="text-sm font-bold">Poltekkes Wira Husada Nusantara</h1>
            </div>
          </div>
          <div className="my-auto space-y-4 max-w-sm">
            <div className="text-4xl font-extrabold leading-tight">Mulai Langkah Awal Masa Depanmu</div>
            <p className="text-blue-100 text-sm">Lengkapi formulir pendaftaran di sebelah kanan untuk membuat akun calon mahasiswa baru.</p>
          </div>
          <div className="text-xs opacity-60">© 2026 Poltekkes WHN Malang. All rights reserved.</div>
        </div>

        {/* KOLOM KANAN: Form Input Sesuai Permintaan */}
        <div className="flex items-center justify-center p-6 sm:p-10 bg-white">
          <div className="w-full max-w-md space-y-5">
            <div>
              <p className="text-[10px] font-bold text-blue-600 tracking-wider uppercase mb-1">PMB Online</p>
              <h2 className="text-xl font-bold tracking-tight text-gray-900">Registrasi Akun Baru</h2>
            </div>

            <form className="space-y-3" onSubmit={handleSubmit}>
              
              {/* fullName */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700">Nama Lengkap</label>
                <input
                  name="fullName"
                  type="text"
                  required
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* email */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700">Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  onChange={handleChange}
                  placeholder="contoh@email.com"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* password */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700">Kata Sandi</label>
                <input
                  name="password"
                  type="password"
                  required
                  onChange={handleChange}
                  placeholder="Buat kata sandi akun"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* phoneNumber */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700">Nomor Telepon / WhatsApp</label>
                <input
                  name="phoneNumber"
                  type="tel"
                  required
                  onChange={handleChange}
                  placeholder="Contoh: 081234567890"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* birthPlace & birthDate (Dibuat sebaris biar hemat ruang) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700">Tempat Lahir</label>
                  <input
                    name="birthPlace"
                    type="text"
                    required
                    onChange={handleChange}
                    placeholder="Kota Lahir"
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700">Tanggal Lahir</label>
                  <input
                    name="birthDate"
                    type="date"
                    required
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* gender */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700">Jenis Kelamin</label>
                <select
                  name="gender"
                  required
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 bg-white text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">-- Pilih Jenis Kelamin --</option>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              {/* prodiSelected */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700">Pilihan Program Studi</label>
                <select
                  name="prodiSelected"
                  required
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 bg-white text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">-- Pilih Program Studi --</option>
                  <option value="D3 Keperawatan">D3 Keperawatan</option>
                  <option value="D3 Farmasi">D3 Farmasi</option>
                  <option value="D4 Fisioterapi">D4 Fisioterapi</option>
                </select>
              </div>

              {/* tahunAjaran */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700">Tahun Ajaran</label>
                <select
                  name="tahunAjaran"
                  required
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900 bg-white text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="2026/2027">2026/2027</option>
                  <option value="2027/2028">2027/2028</option>
                </select>
              </div>

              {/* Tombol Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
                </button>
              </div>

              <div className="text-center pt-2">
                <button type="button" onClick={() => router.push('/')} className="text-xs font-bold text-gray-500 hover:text-blue-600 transition">
                   Kembali ke Login
                </button>
              </div>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
