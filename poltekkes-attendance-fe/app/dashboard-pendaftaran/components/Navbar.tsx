import React from 'react';

interface NavbarProps {
  fullName: string;
  avatarUrl?: string;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ fullName, avatarUrl, onLogout }) => {
  const initialAvatar = (fullName || 'C')[0]?.toUpperCase() || 'C';

  return (
    <nav className="flex items-center justify-between bg-blue-800 text-white px-6 py-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded bg-white flex items-center justify-center font-bold text-blue-800">W</div>
        <span className="font-bold text-sm tracking-wide">POLTEKKES WIRA HUSADA NUSANTARA</span>
      </div>
      <div className="flex items-center gap-3 text-xs font-semibold">
        <span>{fullName}</span>
        <div className="h-8 w-8 rounded-full bg-blue-600 border border-blue-400 overflow-hidden flex items-center justify-center font-bold text-white shadow">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            initialAvatar
          )}
        </div>
        <button
          onClick={onLogout}
          className="ml-2 rounded border border-red-300 bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-xs font-bold transition"
        >
          Keluar
        </button>
      </div>
    </nav>
  );
};
