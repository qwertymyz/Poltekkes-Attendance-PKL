import React from 'react';
import { EducationHistory } from '../../../type';

interface EducationHistorySectionProps {
  educationList: EducationHistory[];
  isOpen: boolean;
  onToggle: () => void;
  onOpenAddEduModal: () => void;
  onDeleteEducation: (id: string) => void;
}

export const EducationHistorySection: React.FC<EducationHistorySectionProps> = ({
  educationList,
  isOpen,
  onToggle,
  onOpenAddEduModal,
  onDeleteEducation,
}) => {
  return (
    <div className="border-t border-gray-100 pt-4 space-y-4">
      <div
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none group border-b border-gray-100 pb-2"
      >
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-red-900 text-sm sm:text-base">Education History (Riwayat Pendidikan)</h3>
          <span className="bg-blue-100 text-blue-800 font-bold text-[10px] px-2 py-0.5 rounded-full">
            {educationList.length} Sekolah / Kampus
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenAddEduModal();
            }}
            className="bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 font-bold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm transition"
          >
            + Tambah Riwayat
          </button>
          <button className="text-gray-400 group-hover:text-gray-700 text-xs font-bold transition">
            {isOpen ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="space-y-3 pt-1">
          {educationList.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <p className="text-xs text-gray-500 font-medium">Belum ada data riwayat pendidikan.</p>
              <button
                onClick={onOpenAddEduModal}
                className="mt-2 text-xs font-bold text-blue-600 underline"
              >
                + Tambah Sekolah / Perguruan Tinggi
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {educationList.map((edu) => (
                <div
                  key={edu.id}
                  className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm space-y-2 relative group hover:border-blue-300 transition"
                >
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 bg-red-100 text-red-800 text-[10px] font-extrabold rounded uppercase">
                      🎓 {edu.level}
                    </span>
                    <button
                      onClick={() => onDeleteEducation(edu.id)}
                      className="text-gray-400 hover:text-red-600 text-xs p-1"
                      title="Hapus"
                    >
                      🗑️
                    </button>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900">{edu.institutionName}</h4>
                    {edu.major && <p className="text-xs text-gray-600 font-medium">Jurusan: {edu.major}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500 border-t pt-2 mt-1">
                    <div>
                      <span className="text-gray-400 block text-[10px]">Tahun Lulus</span>
                      <span className="font-bold text-gray-800">{edu.graduationYear || '-'}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Kota / Kab</span>
                      <span className="font-bold text-gray-800">{edu.city || '-'}</span>
                    </div>
                    {edu.gpaScore && (
                      <div className="col-span-2">
                        <span className="text-gray-400 text-[10px]">Nilai Rata-rata / GPA: </span>
                        <span className="font-bold text-blue-700">{edu.gpaScore}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
