import React from 'react';

interface CompletenessWidgetProps {
  completeness: number;
  onOpenEditModal: () => void;
}

export const CompletenessWidget: React.FC<CompletenessWidgetProps> = ({
  completeness,
  onOpenEditModal,
}) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm h-fit space-y-6">
      <div className="flex justify-between items-center border-b pb-3">
        <h3 className="font-bold text-gray-800 text-sm">Kelengkapan Berkas</h3>
        <span
          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
            completeness === 100 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
          }`}
        >
          {completeness}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="space-y-4 text-xs">
        <div className="space-y-1">
          <div className="flex justify-between font-medium text-gray-700">
            <span>Data Pribadi</span>
            <span className={completeness === 100 ? 'text-green-600 font-bold' : 'text-amber-600 font-bold'}>
              {completeness === 100 ? 'Lengkap' : 'Belum Lengkap'}
            </span>
          </div>
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                completeness === 100 ? 'bg-green-500' : 'bg-blue-600'
              }`}
              style={{ width: `${completeness}%` }}
            ></div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between font-medium text-gray-700">
            <span>Riwayat Pendidikan</span>
            <span className="text-gray-400">100%</span>
          </div>
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div className="bg-green-500 h-full w-full"></div>
          </div>
        </div>
      </div>

      {/* Tombol Aksi Cepat */}
      <div className="pt-4 border-t border-gray-100">
        <button
          onClick={onOpenEditModal}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg text-xs shadow transition flex items-center justify-center gap-1"
        >
          🚀 Lengkapi Data Sekarang
        </button>
      </div>
    </div>
  );
};
