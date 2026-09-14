import React from 'react';

interface CompletenessAlertProps {
  completeness: number;
  onOpenEditModal: () => void;
}

export const CompletenessAlert: React.FC<CompletenessAlertProps> = ({
  completeness,
  onOpenEditModal,
}) => {
  if (completeness < 100) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-xs text-yellow-800 flex items-start justify-between gap-3">
        <div className="flex gap-2">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="font-bold">Profil Belum Lengkap ({completeness}%)</p>
            <p className="mt-0.5 opacity-90">
              Harap lengkapi profil Anda untuk dapat melanjutkan proses verifikasi berkas pendaftaran.
            </p>
          </div>
        </div>
        <button
          onClick={onOpenEditModal}
          className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition whitespace-nowrap shadow-sm"
        >
          Lengkapi Data
        </button>
      </div>
    );
  }

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-xs text-green-800 flex items-center gap-2">
      <span className="text-lg">✅</span>
      <div>
        <p className="font-bold">Profil Lengkap (100%)</p>
        <p className="mt-0.5 opacity-90">
          Data diri Anda telah lengkap dan siap diverifikasi oleh tim admisi.
        </p>
      </div>
    </div>
  );
};
