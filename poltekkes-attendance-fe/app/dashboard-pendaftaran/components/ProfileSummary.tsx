import React, { RefObject } from 'react';
import { StudentProfileData } from './types';

interface ProfileSummaryProps {
  studentProfile: StudentProfileData;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onAvatarChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenEditModal: () => void;
}

export const ProfileSummary: React.FC<ProfileSummaryProps> = ({
  studentProfile,
  fileInputRef,
  onAvatarChange,
  onOpenEditModal,
}) => {
  return (
    <>
      {/* Header: Profile Details + Edit Profile button */}
      <div className="flex justify-between items-center border-b pb-4">
        <h2 className="font-semibold text-gray-500 text-sm tracking-wide">Profile Details</h2>
        <button
          onClick={onOpenEditModal}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-lg shadow-sm transition"
        >
          <span>✏️</span> Edit Profile
        </button>
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={onAvatarChange}
        accept="image/*"
        className="hidden"
      />

      {/* Profile Summary & Photo Row */}
      <div className="bg-gray-50/70 border border-gray-200/60 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-5">
        <div className="relative border border-dashed border-gray-300 rounded-xl overflow-hidden bg-white w-24 h-24 shrink-0 flex flex-col items-center justify-center group shadow-inner">
          {studentProfile.avatarUrl ? (
            <>
              <img
                src={studentProfile.avatarUrl}
                alt="Foto Profil"
                className="w-full h-full object-cover"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white text-[10px] font-bold cursor-pointer"
              >
                <span>📷 Ganti</span>
              </div>
            </>
          ) : (
            <div
              className="flex flex-col items-center justify-center p-2 text-center"
              onClick={() => fileInputRef.current?.click()}
            >
              <span className="text-2xl text-gray-400">👤</span>
              <span className="text-[9px] font-bold text-blue-600 underline mt-1 cursor-pointer">
                Upload Foto
              </span>
            </div>
          )}
        </div>
        <div className="space-y-1 text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-extrabold rounded uppercase tracking-wider">
              {studentProfile.prodiSelected || 'D3 Keperawatan'}
            </span>
            <span
              className={`px-2 py-0.5 text-[10px] font-extrabold rounded uppercase tracking-wider ${
                studentProfile.status === 'REGISTERED'
                  ? 'bg-green-100 text-green-800 border border-green-300'
                  : studentProfile.status === 'VERIFIED'
                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                  : studentProfile.status === 'TEST_PASSED'
                  ? 'bg-purple-100 text-purple-800 border border-purple-300'
                  : studentProfile.status === 'REJECTED'
                  ? 'bg-red-100 text-red-800 border border-red-300'
                  : 'bg-yellow-100 text-yellow-800 border border-yellow-300'
              }`}
            >
              {studentProfile.status === 'SUBMITTED'
                ? 'Status: Belum Terdaftar (Pendaftaran Awal)'
                : studentProfile.status === 'VERIFIED'
                ? 'Status: Berkas Terverifikasi'
                : studentProfile.status === 'TEST_PASSED'
                ? 'Status: Lulus Tes PMB'
                : studentProfile.status === 'REGISTERED'
                ? 'Status: Resmi Mahasiswa (Diterima)'
                : `Status: ${studentProfile.status}`}
            </span>
          </div>
          <h3 className="font-extrabold text-gray-900 text-lg leading-tight">{studentProfile.fullName}</h3>
          <p className="text-xs text-gray-500 font-mono">
            NRM: {studentProfile.nrm || 'STD-2026-0001'} | Email: {studentProfile.email}
          </p>
        </div>
      </div>
    </>
  );
};
