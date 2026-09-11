'use client';

import React from 'react';
import { Course } from '../../type';


interface MataKuliahEditModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
  selectedMatkul: Course | null;
  setSelectedMatkul: React.Dispatch<React.SetStateAction<Course | null>>;
}

export default function MataKuliahEditModal({
  show,
  onClose,
  onSubmit,
  saving,
  selectedMatkul,
  setSelectedMatkul,
}: MataKuliahEditModalProps) {
  if (!show || !selectedMatkul) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl text-xs text-gray-900">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-sm font-bold text-gray-900">✏️ Edit Data Mata Kuliah</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-sm">✕</button>
        </div>
        
        <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Kode Mata Kuliah</label>
            <input 
              type="text" 
              value={selectedMatkul.code} 
              onChange={(e) => setSelectedMatkul({...selectedMatkul, code: e.target.value})}
              className="w-full border p-2.5 rounded-lg font-mono text-blue-700 font-bold focus:outline-blue-500"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Nama Mata Kuliah</label>
            <input 
              type="text" 
              value={selectedMatkul.name} 
              onChange={(e) => setSelectedMatkul({...selectedMatkul, name: e.target.value})}
              className="w-full border p-2.5 rounded-lg text-gray-900 font-bold focus:outline-blue-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Jumlah SKS</label>
              <input 
                type="number" 
                min="1" max="6"
                value={selectedMatkul.sks} 
                onChange={(e) => setSelectedMatkul({...selectedMatkul, sks: Number(e.target.value)})}
                className="w-full border p-2.5 rounded-lg font-semibold focus:outline-blue-500"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Semester</label>
              <input 
                type="number" 
                min="1" max="8"
                value={selectedMatkul.semester} 
                onChange={(e) => setSelectedMatkul({...selectedMatkul, semester: Number(e.target.value)})}
                className="w-full border p-2.5 rounded-lg font-semibold focus:outline-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Program Studi</label>
            <select
              value={selectedMatkul.prodi}
              onChange={(e) => setSelectedMatkul({...selectedMatkul, prodi: e.target.value})}
              className="w-full border p-2.5 rounded-lg bg-white font-semibold focus:outline-blue-500"
            >
              <option value="D3 Keperawatan">D3 Keperawatan</option>
              <option value="D3 Farmasi">D3 Farmasi</option>
              <option value="D4 Fisioterapi">D4 Fisioterapi</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 mt-2 pt-3 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 bg-gray-50 border rounded-lg hover:bg-gray-100 font-bold">Batal</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow disabled:opacity-50">
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
