'use client';

import React from 'react';
import { EventItem } from '../../type';

interface EventTabContentProps {
  events: EventItem[];
  onAddClick: () => void;
  onEditClick: (event: EventItem) => void;
  onDeleteClick: (id: string) => void;
  onQrClick: (event: EventItem) => void; // Menambahkan tipe data prop onQrClick agar dikenali page.tsx
}

export default function EventTabContent({
  events,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onQrClick, // Menerima fungsi trigger handler dari berkas utama
}: EventTabContentProps) {
  const isEventActive = (ev: EventItem) => {
    if (!ev.isActive) return false;
    const endTime = new Date(ev.date).getTime() + (ev.durationMin || 30) * 60 * 1000;
    return Date.now() <= endTime;
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
      {/* Header Section */}
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h3 className="font-extrabold text-base text-gray-900">Event Presensi Mahasiswa</h3>
          <p className="text-xs text-gray-500">Kelola sesi pertemuan, waktu durasi, dan generate QR Code scanner</p>
        </div>
        <button
          onClick={onAddClick}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow transition"
        >
          + Tambah Event Baru
        </button>
      </div>

      {/* Grid List Item Event */}
      <div className="space-y-3">
        {events.length === 0 ? (
          <p className="text-center py-6 text-xs text-gray-400">Belum ada agenda pertemuan atau event presensi.</p>
        ) : (
          events.map((ev) => {
            const active = isEventActive(ev);
            return (
              <div 
                key={ev.id} 
                className="border border-gray-200 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white shadow-sm gap-4 hover:border-gray-300 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-gray-900">{ev.title}</h4>
                    {active ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-green-100 text-green-700 border border-green-200">
                        ● Sesi Aktif
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500 border border-gray-200">
                        ○ Selesai / Tidak Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 font-medium">
                    📅 {new Date(ev.date).toLocaleString('id-ID')} | ⏳ Durasi: {ev.durationMin} Menit
                  </p>
                  {ev.scheduleId && (
                    <p className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-mono inline-block">
                      Ref ID: {ev.scheduleId}
                    </p>
                  )}
                </div>
              
              {/* Tombol Aksi CRUD Lengkap */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button 
                  onClick={() => onQrClick(ev)} // Menghubungkan klik ke fungsi pemanggil pop-up modal QR Code
                  className="bg-green-600 hover:bg-green-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow transition"
                >
                  📱 QR Scan
                </button>
                <button
                  onClick={() => onEditClick(ev)}
                  className="bg-gray-100 hover:bg-gray-200 text-blue-600 px-2.5 py-1.5 rounded text-[11px] font-bold transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDeleteClick(ev.id)}
                  className="bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1.5 rounded text-[11px] font-bold transition"
                >
                  Hapus
                </button>
              </div>
            </div>
          );
        })
      )}
      </div>
    </div>
  );
}
