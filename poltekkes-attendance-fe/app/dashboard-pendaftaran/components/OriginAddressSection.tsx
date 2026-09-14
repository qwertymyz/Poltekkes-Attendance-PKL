import React from 'react';

interface OriginAddressSectionProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const OriginAddressSection: React.FC<OriginAddressSectionProps> = ({
  isOpen,
  onToggle,
}) => {
  return (
    <div className="border-t border-gray-100 pt-4 space-y-4">
      <div
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none group border-b border-gray-100 pb-2"
      >
        <h3 className="font-bold text-red-900 text-sm sm:text-base">Origin Address</h3>
        <button className="text-gray-400 group-hover:text-gray-700 text-xs font-bold transition">
          {isOpen ? '▲' : '▼'}
        </button>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12 text-xs sm:text-sm pt-1">
          <div>
            <p className="text-xs text-gray-400 font-normal">Full Address</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">Jl. Raya Panglima Sudirman No. 12</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">RT / RW</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">002 / 005</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">Subdistrict (Kelurahan)</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">Kanigaran</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">District (Kecamatan)</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">Mayangan</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">City / Regency</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">Probolinggo</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">Province</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">Jawa Timur</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">Postal Code</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">67213</p>
          </div>
        </div>
      )}
    </div>
  );
};
