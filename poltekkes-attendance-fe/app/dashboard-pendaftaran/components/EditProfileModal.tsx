import React from 'react';
import { EditProfileFormData } from './types';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  editForm: EditProfileFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  editForm,
  onChange,
  onSubmit,
  saving,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl">
        <div className="flex justify-between items-center border-b pb-3">
          <h3 className="font-bold text-base text-gray-900">Edit Informasi Profil</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 font-bold text-sm"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Nama Lengkap</label>
            <input
              required
              type="text"
              name="fullName"
              value={editForm.fullName}
              onChange={onChange}
              placeholder="Masukkan nama lengkap Anda"
              className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Nomor Telepon / WhatsApp</label>
            <input
              required
              type="tel"
              name="phoneNumber"
              value={editForm.phoneNumber}
              onChange={onChange}
              placeholder="Contoh: 081234567890"
              className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Tempat Lahir</label>
              <input
                required
                type="text"
                name="birthPlace"
                value={editForm.birthPlace}
                onChange={onChange}
                placeholder="Kota lahir"
                className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Tanggal Lahir</label>
              <input
                required
                type="date"
                name="birthDate"
                value={editForm.birthDate}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Jenis Kelamin</label>
              <select
                name="gender"
                value={editForm.gender}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="MALE">Laki-laki (Male)</option>
                <option value="FEMALE">Perempuan (Female)</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Program Studi Pilihan</label>
              <select
                name="prodiSelected"
                value={editForm.prodiSelected}
                onChange={onChange}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="D3 Keperawatan">D3 Keperawatan</option>
                <option value="D3 Farmasi">D3 Farmasi</option>
                <option value="D4 Fisioterapi">D4 Fisioterapi</option>
              </select>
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
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
