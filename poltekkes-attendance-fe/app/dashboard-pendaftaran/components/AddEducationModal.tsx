import React from 'react';
import { NewEducationFormData } from './types';

interface AddEducationModalProps {
  isOpen: boolean;
  onClose: () => void;
  newEdu: NewEducationFormData;
  onChange: (fields: Partial<NewEducationFormData>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const AddEducationModal: React.FC<AddEducationModalProps> = ({
  isOpen,
  onClose,
  newEdu,
  onChange,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex justify-between items-center border-b pb-3">
          <h3 className="font-bold text-base text-gray-900">Tambah Riwayat Pendidikan</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold">
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Tingkat Pendidikan</label>
            <select
              value={newEdu.level}
              onChange={(e) => onChange({ level: e.target.value })}
              className="w-full border rounded-lg p-2.5 bg-white font-semibold"
            >
              <option value="SMA / SMK / MA">SMA / SMK / MA</option>
              <option value="SMP / MTs">SMP / MTs</option>
              <option value="SD / MI">SD / MI</option>
              <option value="D3 / D4 / S1">D3 / D4 / S1</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Nama Sekolah / Institusi</label>
            <input
              required
              type="text"
              value={newEdu.institutionName}
              onChange={(e) => onChange({ institutionName: e.target.value })}
              placeholder="Contoh: SMK Telkom Malang"
              className="w-full border rounded-lg p-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Jurusan (Opsional)</label>
              <input
                type="text"
                value={newEdu.major}
                onChange={(e) => onChange({ major: e.target.value })}
                placeholder="IPA / IPS / RPL"
                className="w-full border rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Tahun Lulus</label>
              <input
                required
                type="number"
                value={newEdu.graduationYear}
                onChange={(e) => onChange({ graduationYear: Number(e.target.value) })}
                className="w-full border rounded-lg p-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Nilai Rata-rata / IPK</label>
              <input
                type="number"
                step="0.1"
                value={newEdu.gpaScore}
                onChange={(e) => onChange({ gpaScore: Number(e.target.value) })}
                placeholder="Contoh: 88.5"
                className="w-full border rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Kota / Kabupaten</label>
              <input
                type="text"
                value={newEdu.city}
                onChange={(e) => onChange({ city: e.target.value })}
                placeholder="Kota Malang"
                className="w-full border rounded-lg p-2.5"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg font-bold text-gray-600 hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
