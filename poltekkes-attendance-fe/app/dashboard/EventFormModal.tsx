'use client';

import React, { useEffect, useState } from 'react';
import { EventItem } from '../../type';

interface EventFormModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; date: string; durationMin: number; scheduleId: string }) => void;
  saving: boolean;
  editData: EventItem | null;
}

export default function EventFormModal({
  show,
  onClose,
  onSubmit,
  saving,
  editData,
}: EventFormModalProps) {
  const [form, setForm] = useState({
    title: '',
    date: '',
    durationMin: 60,
    scheduleId: ''
  });

  // Sinkronisasi data saat modal dibuka untuk Edit atau Tambah Baru
  useEffect(() => {
    if (editData) {
      // Potong format ISO date agar sesuai dengan format input datetime-local (YYYY-MM-DDTHH:MM)
      const formattedDate = editData.date ? editData.date.slice(0, 16) : '';
      setForm({
        title: editData.title || '',
        date: formattedDate,
        durationMin: editData.durationMin || 60,
        scheduleId: editData.scheduleId || ''
      });
    } else {
      setForm({
        title: '',
        date: new Date().toISOString().slice(0, 16),
        durationMin: 60,
        scheduleId: ''
      });
    }
  }, [editData, show]);

  if (!show) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-xs text-gray-900 border border-gray-100">
        <div className="flex justify-between items-center border-b pb-3 mb-2">
          <h3 className="text-sm font-bold text-gray-900">
            {editData ? '✏️ Edit Event Presensi' : '➕ Tambah Event Presensi Baru'}
          </h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Judul Pertemuan (title) */}
          <div>
            <label className="font-bold text-gray-500 uppercase tracking-wider block mb-1">Nama Event / Pertemuan</label>
            <input
              required
              type="text"
              placeholder="Contoh: Pertemuan 1 - Praktikum Keperawatan"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-bold"
            />
          </div>

          {/* Waktu Pelaksanaan (date) */}
          <div>
            <label className="font-bold text-gray-500 uppercase tracking-wider block mb-1">Tanggal & Jam Pelaksanaan</label>
            <input
              required
              type="datetime-local"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold"
            />
          </div>

          {/* Durasi & Schedule ID */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-500 uppercase tracking-wider block mb-1">Durasi (Menit)</label>
              <input
                required
                type="number"
                min="5"
                value={form.durationMin}
                onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })}
                className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-gray-500 uppercase tracking-wider block mb-1">Jadwal ID (Schedule)</label>
              <input
                required
                type="text"
                placeholder="Masukkan UUID Schedule"
                value={form.scheduleId}
                onChange={(e) => setForm({ ...form, scheduleId: e.target.value })}
                className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono text-gray-600"
              />
            </div>
          </div>

          {/* Aksi Form */}
          <div className="flex justify-end gap-2 mt-2 pt-3 border-t">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 text-gray-600 bg-gray-50 border rounded-lg hover:bg-gray-100 font-bold transition"
            >
              Batal
            </button>
            <button 
              type="submit" 
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow transition disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
