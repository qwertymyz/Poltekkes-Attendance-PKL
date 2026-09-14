import React from 'react';
import { StudentProfileData } from './types';

interface PersonalDataSectionProps {
  studentProfile: StudentProfileData;
  isOpen: boolean;
  onToggle: () => void;
}

export const PersonalDataSection: React.FC<PersonalDataSectionProps> = ({
  studentProfile,
  isOpen,
  onToggle,
}) => {
  return (
    <div className="space-y-4 pt-1">
      <div
        onClick={onToggle}
        className="flex justify-between items-center cursor-pointer select-none group border-b border-gray-100 pb-2"
      >
        <h3 className="font-bold text-red-900 text-sm sm:text-base">Personal Data</h3>
        <button className="text-gray-400 group-hover:text-gray-700 text-xs font-bold transition">
          {isOpen ? '▲' : '▼'}
        </button>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-12 text-xs sm:text-sm pt-1">
          <div>
            <p className="text-xs text-gray-400 font-normal">Full Name</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">{studentProfile.fullName || '-'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">E-mail</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">{studentProfile.email || '-'}</p>
          </div>

          <div>
            <p className="text-xs text-gray-400 font-normal">Gender</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">
              {studentProfile.gender === 'MALE' ? 'Male' : studentProfile.gender === 'FEMALE' ? 'Female' : '-'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">Place of Birth</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">{studentProfile.birthPlace || '-'}</p>
          </div>

          <div>
            <p className="text-xs text-gray-400 font-normal">Date of Birth</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">
              {studentProfile.birthDate
                ? new Date(studentProfile.birthDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : '-'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">Phone No. / WhatsApp</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">{studentProfile.phoneNumber || '-'}</p>
          </div>

          <div>
            <p className="text-xs text-gray-400 font-normal">Identity No. / NRM</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">{studentProfile.nrm || 'STD-2026-0001'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-normal">Elective Study Programs</p>
            <p className="font-bold text-blue-700 text-sm mt-0.5">{studentProfile.prodiSelected || 'D3 Keperawatan'}</p>
          </div>

          <div>
            <p className="text-xs text-gray-400 font-normal">Registration Status</p>
            <p className="font-bold text-green-700 text-sm mt-0.5">{studentProfile.status || 'SUBMITTED'}</p>
          </div>
        </div>
      )}
    </div>
  );
};
