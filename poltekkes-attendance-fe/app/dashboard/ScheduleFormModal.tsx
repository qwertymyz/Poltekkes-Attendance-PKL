'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Course } from '../../type';

interface ScheduleFormModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => void;
  saving: boolean;
}

export default function ScheduleFormModal({ show, onClose, onSubmit, saving }: ScheduleFormModalProps) {
  const [courseId, setCourseId] = useState('');
  const [day, setDay] = useState('MONDAY'); // 🌟 Diubah ke format bahasa Inggris
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [room, setRoom] = useState('');
  const [lectures, setLectures] = useState(''); // 🌟 Kolom baru untuk Nama Dosen

  const [courses, setCourses] = useState<Course[]>([]);
  const [fetchingCourses, setFetchingCourses] = useState(false);

  // Otomatis ambil data Mata Kuliah dari database asli saat pop-up dibuka
  useEffect(() => {
    if (show) {
      const loadCourses = async () => {
        setFetchingCourses(true);
        try {
          const res = await api.courses.getAll();
          if (res.success && res.data) {
            setCourses(res.data);
            if (res.data.length > 0) setCourseId(res.data[0].id);
          }
        } catch (err) {
          console.error('Gagal mengambil data mata kuliah untuk dropdown jadwal:', err);
        } finally {
          setFetchingCourses(false);
        }
      };
      loadCourses();
      
      // Reset isian formulir
      setDay('MONDAY');
      setStartTime('');
      setEndTime('');
      setRoom('');
      setLectures('');
    }
  }, [show]);

  if (!show) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mengirim objek data bersih yang strukturnya sama persis dengan body Postman kamu
    onSubmit({
      courseId,
      day,
      startTime,
      endTime,
      room,
      lectures // 🌟 Ikut dikirim ke backend
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
      <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl border border-gray-100">
        
        <div className="border-b pb-2 flex justify-between items-center">
          <h3 className="font-extrabold text-base text-gray-900">Jadwal Kuliah Baru</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-sm">✕</button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-medium">
          {/* Dropdown Pilihan Mata Kuliah */}
          <div>
            <label className="font-bold text-gray-700 block mb-1">Pilih Mata Kuliah (Akar Utama)</label>
            <select
              required
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
            >
              {fetchingCourses ? (
                <option disabled>Mengambil data matkul dari database...</option>
              ) : courses.length === 0 ? (
                <option disabled>Belum ada data mata kuliah. Isi Tab 3 dahulu!</option>
              ) : (
                courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                ))
              )}
            </select>
          </div>

          {/* Hari Kuliah (Disamakan dengan format EN kapital di database asli kamu) */}
          <div>
            <label className="font-bold text-gray-700 block mb-1">Hari Perkuliahan</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
            >
              <option value="MONDAY">MONDAY (Senin)</option>
              <option value="TUESDAY">TUESDAY (Selasa)</option>
              <option value="WEDNESDAY">WEDNESDAY (Rabu)</option>
              <option value="THURSDAY">THURSDAY (Kamis)</option>
              <option value="FRIDAY">FRIDAY (Jumat)</option>
              <option value="SATURDAY">SATURDAY (Sabtu)</option>
            </select>
          </div>

          {/* Jam Mulai & Selesai */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Jam Masuk (Mulai)</label>
              <input
                required
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Jam Keluar (Selesai)</label>
              <input
                required
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
              />
            </div>
          </div>

          {/* Ruangan Kelas */}
          <div>
            <label className="font-bold text-gray-700 block mb-1">Ruangan / Lokasi Kelas</label>
            <input
              required
              type="text"
              placeholder="Contoh: Ruang Amarta 203"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
            />
          </div>

          {/* 🌟 BARIS BARU: Input Nama Dosen Pengajar */}
          <div>
            <label className="font-bold text-gray-700 block mb-1">Dosen Pengajar (Lectures)</label>
            <input
              required
              type="text"
              placeholder="Contoh: Ns. Abimanyu, S.Kep., M.Kep."
              value={lectures}
              onChange={(e) => setLectures(e.target.value)}
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
            />
          </div>

          {/* Tombol Konfirmasi */}
          <div className="flex justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg font-bold text-gray-600 hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={saving} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow disabled:opacity-50">
              {saving ? 'Menyimpan...' : 'Simpan Jadwal Kuliah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
