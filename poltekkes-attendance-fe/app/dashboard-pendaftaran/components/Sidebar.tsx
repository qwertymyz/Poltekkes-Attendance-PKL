import React from 'react';

interface SidebarProps {
  onOpenEditModal: () => void;
  onOpenAddEduModal: () => void;
  onUploadPhotoClick: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenEditModal,
  onOpenAddEduModal,
  onUploadPhotoClick,
}) => {
  return (
    <aside className="w-full lg:w-64 bg-white border-r border-gray-200 p-6 space-y-6">
      <div>
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Akun Saya</p>
        <ul className="space-y-2 text-sm font-medium text-gray-600">
          <li className="text-blue-600 bg-blue-50 px-3 py-2 rounded-lg cursor-pointer font-bold">🎛️ Dashboard</li>
          <li
            onClick={onOpenEditModal}
            className="hover:bg-blue-50 hover:text-blue-600 px-3 py-2 rounded-lg cursor-pointer transition"
          >
            👤 Data Pribadi (Edit)
          </li>
          <li
            onClick={onOpenAddEduModal}
            className="hover:bg-blue-50 hover:text-blue-600 px-3 py-2 rounded-lg cursor-pointer transition font-semibold text-blue-700 bg-blue-50/50"
          >
            🎓 Riwayat Pendidikan (+Tambah)
          </li>
          <li
            onClick={onUploadPhotoClick}
            className="hover:bg-blue-50 hover:text-blue-600 px-3 py-2 rounded-lg cursor-pointer transition font-semibold"
          >
            📷 Upload Foto
          </li>
        </ul>
      </div>
      <div>
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Pendaftaran</p>
        <ul className="space-y-2 text-sm font-medium text-gray-600">
          <li className="hover:bg-gray-50 px-3 py-2 rounded-lg cursor-pointer">📝 Pendaftaran Baru</li>
          <li className="hover:bg-gray-50 px-3 py-2 rounded-lg cursor-pointer">📄 Riwayat Pendaftaran</li>
        </ul>
      </div>
    </aside>
  );
};
