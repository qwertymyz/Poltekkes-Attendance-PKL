'use client';

import React from 'react';
import { Course } from '../../type';

interface CourseTabContentProps {
  courses: Course[];
  onAddClick: () => void;
  onEditClick: (course: Course) => void;
  onDeleteClick: (id: string) => void;
}

export default function CourseTabContent({
  courses,
  onAddClick,
  onEditClick,
  onDeleteClick,
}: CourseTabContentProps) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
      
      {/* Header Section */}
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h3 className="font-extrabold text-base text-gray-900">Data Mata Kuliah</h3>
          <p className="text-xs text-gray-500">Kelola daftar kurikulum mata kuliah Poltekkes</p>
        </div>
        <button 
          onClick={onAddClick}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow transition"
        >
          + Tambah Mata Kuliah
        </button>
      </div>

      {/* Tabel Data */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b font-bold text-gray-600 uppercase text-[10px]">
              <th className="p-3">Kode</th>
              <th className="p-3">Nama Mata Kuliah</th>
              <th className="p-3">SKS</th>
              <th className="p-3">Prodi</th>
              <th className="p-3">Semester</th>
              <th className="p-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 font-medium">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50 transition">
                <td className="p-3 font-mono font-bold text-blue-700">{c.code}</td>
                <td className="p-3 font-bold text-gray-900">{c.name}</td>
                <td className="p-3 text-gray-700">{c.sks} SKS</td>
                <td className="p-3 text-gray-700">{c.prodi}</td>
                <td className="p-3 text-gray-700">Semester {c.semester}</td>
                <td className="p-3 text-center flex items-center justify-center gap-2">
                  
                  {/* TOMBOL EDIT DENGAN KOTAK ABU-ABU */}
                  <button
                    onClick={() => onEditClick(c)}
                    className="bg-gray-100 hover:bg-gray-200 text-blue-600 px-2.5 py-1 rounded text-[11px] font-bold transition"
                  >
                    Edit
                  </button>

                  {/* TOMBOL HAPUS DENGAN KOTAK MERAH MUDA */}
                  <button
                    onClick={() => onDeleteClick(c.id)}
                    className="bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded text-[11px] font-bold transition"
                  >
                    Hapus
                  </button>

                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
