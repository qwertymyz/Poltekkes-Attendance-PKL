'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, removeAuthToken } from '../../lib/api';
import { EducationHistory } from '../../type';

function DashboardPendaftaranContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialName = searchParams.get('nama') || 'Calon Mahasiswa';
  const initialEmail = searchParams.get('email') || 'Data Tidak Tersedia';

  const [studentProfile, setStudentProfile] = useState({
    id: '',
    fullName: initialName,
    email: initialEmail,
    nrm: '',
    phoneNumber: '',
    birthPlace: '',
    birthDate: '',
    gender: 'MALE',
    prodiSelected: 'D3 Keperawatan',
    status: 'SUBMITTED',
    avatarUrl: '',
  });

  const [openPersonalData, setOpenPersonalData] = useState(true);
  const [openOriginAddress, setOpenOriginAddress] = useState(false);
  const [openEducationHistory, setOpenEducationHistory] = useState(true);

  const [educationList, setEducationList] = useState<EducationHistory[]>([]);
  const [showAddEduModal, setShowAddEduModal] = useState(false);
  const [newEdu, setNewEdu] = useState({
    level: 'SMA / SMK / MA',
    institutionName: '',
    major: '',
    graduationYear: new Date().getFullYear(),
    gpaScore: 85,
    city: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [_uploadingAvatar, setUploadingAvatar] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    phoneNumber: '',
    birthPlace: '',
    birthDate: '',
    gender: 'MALE',
    prodiSelected: 'D3 Keperawatan',
  });

  const fetchProfile = async () => {
    try {
      const res = await api.students.getMe();
      if (res.success && res.data) {
        const d = res.data;
        setStudentProfile({
          id: d.id,
          fullName: d.fullName || initialName,
          email: d.user?.email || initialEmail,
          nrm: d.nrm || '',
          phoneNumber: d.phoneNumber || '',
          birthPlace: d.birthPlace || '',
          birthDate: d.birthDate ? new Date(d.birthDate).toISOString().split('T')[0] : '',
          gender: d.gender || '',
          prodiSelected: d.prodiSelected || '',
          status: d.status || 'SUBMITTED',
          avatarUrl: d.avatarUrl || '',
        });
        fetchEducation(d.id);
      }
    } catch {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
      if (stored) {
        try {
          const u = JSON.parse(stored);
          setStudentProfile((prev) => ({
            ...prev,
            fullName: u.name || prev.fullName,
            email: u.email || prev.email,
          }));
        } catch {}
      }
    }
  };

  const fetchEducation = async (studentId: string) => {
    try {
      const res = await api.educationHistories.getByStudent(studentId);
      if (res.success && res.data) setEducationList(res.data);
    } catch {
      setEducationList([
        { id: '1', studentId, level: 'SMA / SMK', institutionName: 'SMK Telkom Malang', major: 'Rekayasa Perangkat Lunak (RPL)', graduationYear: 2026, gpaScore: 92.5, city: 'Kota Malang' },
        { id: '2', studentId, level: 'SMP', institutionName: 'SMP Negeri 1 Malang', graduationYear: 2023, city: 'Kota Malang' },
      ]);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleCreateEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (studentProfile.id) {
        await api.educationHistories.create({
          studentId: studentProfile.id,
          ...newEdu,
        });
        alert('Riwayat pendidikan berhasil ditambahkan!');
        setShowAddEduModal(false);
        fetchEducation(studentProfile.id);
      } else {
        setEducationList((prev) => [
          ...prev,
          { id: String(Date.now()), studentId: 'temp', ...newEdu },
        ]);
        alert('Riwayat pendidikan ditambahkan!');
        setShowAddEduModal(false);
      }
    } catch (err: any) {
      alert(`Gagal menyimpan riwayat pendidikan: ${err.message}`);
    }
  };

  const handleDeleteEducation = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data riwayat pendidikan ini?')) return;
    try {
      if (studentProfile.id) {
        await api.educationHistories.delete(id);
        fetchEducation(studentProfile.id);
      } else {
        setEducationList((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err: any) {
      alert(`Gagal menghapus: ${err.message}`);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setStudentProfile((prev) => ({ ...prev, avatarUrl: previewUrl }));

    if (studentProfile.id) {
      setUploadingAvatar(true);
      try {
        const res = await api.students.uploadAvatar(studentProfile.id, file);
        if (res.success && res.data) {
          setStudentProfile((prev) => ({ ...prev, avatarUrl: res.data.avatarUrl || previewUrl }));
          alert('Foto profil berhasil diunggah!');
        }
      } catch (err: any) {
        alert(`Gagal mengunggah foto profil: ${err.message}`);
      } finally {
        setUploadingAvatar(false);
      }
    }
  };

  const handleOpenEditModal = () => {
    setEditForm({
      fullName: studentProfile.fullName || '',
      phoneNumber: studentProfile.phoneNumber || '',
      birthPlace: studentProfile.birthPlace || '',
      birthDate: studentProfile.birthDate || '',
      gender: studentProfile.gender || 'MALE',
      prodiSelected: studentProfile.prodiSelected || 'D3 Keperawatan',
    });
    setShowEditModal(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (studentProfile.id) {
        const res = await api.students.update(studentProfile.id, {
          fullName: editForm.fullName,
          phoneNumber: editForm.phoneNumber,
          birthPlace: editForm.birthPlace,
          birthDate: editForm.birthDate,
          gender: editForm.gender as any,
          prodiSelected: editForm.prodiSelected,
        });

        if (res.success && res.data) {
          const d = res.data;
          setStudentProfile((prev) => ({
            ...prev,
            fullName: d.fullName,
            phoneNumber: d.phoneNumber,
            birthPlace: d.birthPlace,
            birthDate: d.birthDate ? new Date(d.birthDate).toISOString().split('T')[0] : '',
            gender: d.gender,
            prodiSelected: d.prodiSelected,
          }));
        }
      } else {
        setStudentProfile((prev) => ({
          ...prev,
          ...editForm,
        }));
      }
      alert('Profil berhasil diperbarui!');
      setShowEditModal(false);
    } catch (err: any) {
      alert(`Gagal memperbarui profil: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    router.push('/');
  };

  // Profile completeness calculation
  const fieldsToCheck = [
    studentProfile.fullName,
    studentProfile.email,
    studentProfile.phoneNumber,
    studentProfile.birthPlace,
    studentProfile.birthDate,
    studentProfile.gender,
    studentProfile.prodiSelected,
  ];
  const filledCount = fieldsToCheck.filter((f) => f && f.trim() !== '' && f !== 'Data Tidak Tersedia').length;
  const completeness = Math.round((filledCount / fieldsToCheck.length) * 100);

  const initialAvatar = (studentProfile.fullName || 'C')[0].toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col">
      
      {/* NAVBAR ATAS */}
      <nav className="flex items-center justify-between bg-blue-800 text-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded bg-white flex items-center justify-center font-bold text-blue-800">W</div>
          <span className="font-bold text-sm tracking-wide">POLTEKKES WIRA HUSADA NUSANTARA</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span>{studentProfile.fullName}</span>
          <div className="h-8 w-8 rounded-full bg-blue-600 border border-blue-400 overflow-hidden flex items-center justify-center font-bold text-white shadow">
            {studentProfile.avatarUrl ? (
              <img src={studentProfile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              initialAvatar
            )}
          </div>
          <button
            onClick={handleLogout}
            className="ml-2 rounded border border-red-300 bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-xs font-bold transition"
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* BODY UTAMA: SIDEBAR + KONTEN */}
      <div className="flex flex-1 flex-col lg:flex-row">
        
        {/* MENU SIDEBAR KIRI */}
        <aside className="w-full lg:w-64 bg-white border-r border-gray-200 p-6 space-y-6">
          <div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Akun Saya</p>
            <ul className="space-y-2 text-sm font-medium text-gray-600">
              <li className="text-blue-600 bg-blue-50 px-3 py-2 rounded-lg cursor-pointer font-bold">🎛️ Dashboard</li>
              <li onClick={handleOpenEditModal} className="hover:bg-blue-50 hover:text-blue-600 px-3 py-2 rounded-lg cursor-pointer transition">👤 Data Pribadi (Edit)</li>
              <li onClick={() => setShowAddEduModal(true)} className="hover:bg-blue-50 hover:text-blue-600 px-3 py-2 rounded-lg cursor-pointer transition font-semibold text-blue-700 bg-blue-50/50">🎓 Riwayat Pendidikan (+Tambah)</li>
              <li onClick={() => fileInputRef.current?.click()} className="hover:bg-blue-50 hover:text-blue-600 px-3 py-2 rounded-lg cursor-pointer transition font-semibold">📷 Upload Foto</li>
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

        {/* KONTEN TENGAH & KANAN */}
        <main className="flex-1 p-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* KOLOM INFORMASI PROFIL */}
          <div className="xl:col-span-2 bg-white border border-gray-200 rounded-xl p-6 md:p-8 space-y-6 shadow-sm">
            
            {/* Header: Profile Details + Edit Profile button */}
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="font-semibold text-gray-500 text-sm tracking-wide">Profile Details</h2>
              <button
                onClick={handleOpenEditModal}
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-lg shadow-sm transition"
              >
                <span>✏️</span> Edit Profile
              </button>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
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
                  <div className="flex flex-col items-center justify-center p-2 text-center" onClick={() => fileInputRef.current?.click()}>
                    <span className="text-2xl text-gray-400">👤</span>
                    <span className="text-[9px] font-bold text-blue-600 underline mt-1 cursor-pointer">Upload Foto</span>
                  </div>
                )}
              </div>
              <div className="space-y-1 text-center sm:text-left flex-1">
                <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-extrabold rounded uppercase tracking-wider">
                    {studentProfile.prodiSelected || 'D3 Keperawatan'}
                  </span>
                  <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded uppercase tracking-wider ${
                    studentProfile.status === 'REGISTERED' ? 'bg-green-100 text-green-800 border border-green-300' :
                    studentProfile.status === 'VERIFIED' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                    studentProfile.status === 'TEST_PASSED' ? 'bg-purple-100 text-purple-800 border border-purple-300' :
                    studentProfile.status === 'REJECTED' ? 'bg-red-100 text-red-800 border border-red-300' :
                    'bg-yellow-100 text-yellow-800 border border-yellow-300'
                  }`}>
                    {studentProfile.status === 'SUBMITTED' ? 'Status: Belum Terdaftar (Pendaftaran Awal)' :
                     studentProfile.status === 'VERIFIED' ? 'Status: Berkas Terverifikasi' :
                     studentProfile.status === 'TEST_PASSED' ? 'Status: Lulus Tes PMB' :
                     studentProfile.status === 'REGISTERED' ? 'Status: Resmi Mahasiswa (Diterima)' :
                     `Status: ${studentProfile.status}`}
                  </span>
                </div>
                <h3 className="font-extrabold text-gray-900 text-lg leading-tight">{studentProfile.fullName}</h3>
                <p className="text-xs text-gray-500 font-mono">NRM: {studentProfile.nrm || 'STD-2026-0001'} | Email: {studentProfile.email}</p>
              </div>
            </div>

            {/* SECTION 1: PERSONAL DATA (Red Collapsible Header) */}
            <div className="space-y-4 pt-1">
              <div
                onClick={() => setOpenPersonalData(!openPersonalData)}
                className="flex justify-between items-center cursor-pointer select-none group border-b border-gray-100 pb-2"
              >
                <h3 className="font-bold text-red-900 text-sm sm:text-base">Personal Data</h3>
                <button className="text-gray-400 group-hover:text-gray-700 text-xs font-bold transition">
                  {openPersonalData ? '▲' : '▼'}
                </button>
              </div>

              {openPersonalData && (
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
                    <p className="font-bold text-gray-900 text-sm mt-0.5">{studentProfile.gender === 'MALE' ? 'Male' : studentProfile.gender === 'FEMALE' ? 'Female' : '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-normal">Place of Birth</p>
                    <p className="font-bold text-gray-900 text-sm mt-0.5">{studentProfile.birthPlace || '-'}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400 font-normal">Date of Birth</p>
                    <p className="font-bold text-gray-900 text-sm mt-0.5">
                      {studentProfile.birthDate ? new Date(studentProfile.birthDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}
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

            {/* SECTION 2: ORIGIN ADDRESS (Red Collapsible Header) */}
            <div className="border-t border-gray-100 pt-4 space-y-4">
              <div
                onClick={() => setOpenOriginAddress(!openOriginAddress)}
                className="flex justify-between items-center cursor-pointer select-none group border-b border-gray-100 pb-2"
              >
                <h3 className="font-bold text-red-900 text-sm sm:text-base">Origin Address</h3>
                <button className="text-gray-400 group-hover:text-gray-700 text-xs font-bold transition">
                  {openOriginAddress ? '▲' : '▼'}
                </button>
              </div>

              {openOriginAddress && (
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

            {/* SECTION 3: RIWAYAT PENDIDIKAN (Education History) */}
            <div className="border-t border-gray-100 pt-4 space-y-4">
              <div
                onClick={() => setOpenEducationHistory(!openEducationHistory)}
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
                    onClick={(e) => { e.stopPropagation(); setShowAddEduModal(true); }}
                    className="bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 font-bold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm transition"
                  >
                    + Tambah Riwayat
                  </button>
                  <button className="text-gray-400 group-hover:text-gray-700 text-xs font-bold transition">
                    {openEducationHistory ? '▲' : '▼'}
                  </button>
                </div>
              </div>

              {openEducationHistory && (
                <div className="space-y-3 pt-1">
                  {educationList.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                      <p className="text-xs text-gray-500 font-medium">Belum ada data riwayat pendidikan.</p>
                      <button
                        onClick={() => setShowAddEduModal(true)}
                        className="mt-2 text-xs font-bold text-blue-600 underline"
                      >
                        + Tambah Sekolah / Perguruan Tinggi
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {educationList.map((edu) => (
                        <div key={edu.id} className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm space-y-2 relative group hover:border-blue-300 transition">
                          <div className="flex justify-between items-start">
                            <span className="px-2 py-0.5 bg-red-100 text-red-800 text-[10px] font-extrabold rounded uppercase">
                              🎓 {edu.level}
                            </span>
                            <button
                              onClick={() => handleDeleteEducation(edu.id)}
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

            {/* Peringatan Kelengkapan Berkas */}
            {completeness < 100 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-xs text-yellow-800 flex items-start justify-between gap-3">
                <div className="flex gap-2">
                  <span className="text-lg">⚠️</span>
                  <div>
                    <p className="font-bold">Profil Belum Lengkap ({completeness}%)</p>
                    <p className="mt-0.5 opacity-90">Harap lengkapi profil Anda untuk dapat melanjutkan proses verifikasi berkas pendaftaran.</p>
                  </div>
                </div>
                <button
                  onClick={handleOpenEditModal}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition whitespace-nowrap shadow-sm"
                >
                  Lengkapi Data
                </button>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-xs text-green-800 flex items-center gap-2">
                <span className="text-lg">✅</span>
                <div>
                  <p className="font-bold">Profil Lengkap (100%)</p>
                  <p className="mt-0.5 opacity-90">Data diri Anda telah lengkap dan siap diverifikasi oleh tim admisi.</p>
                </div>
              </div>
            )}
          </div>

          {/* KOLOM KANAN: STATUS PROGRES KELENGKAPAN */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm h-fit space-y-6">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-gray-800 text-sm">Kelengkapan Berkas</h3>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                completeness === 100 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
              }`}>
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
                    className={`h-full transition-all duration-300 ${completeness === 100 ? 'bg-green-500' : 'bg-blue-600'}`}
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
                onClick={handleOpenEditModal}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg text-xs shadow transition flex items-center justify-center gap-1"
              >
                🚀 Lengkapi Data Sekarang
              </button>
            </div>
          </div>

        </main>
      </div>

      {/* MODAL: EDIT PROFIL MAHASISWA */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-base text-gray-900">Edit Informasi Profil</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Nama Lengkap</label>
                <input
                  required
                  type="text"
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  placeholder="Masukkan nama lengkap Anda"
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Nomor Telepon / WhatsApp</label>
                <input
                  required
                  type="tel"
                  value={editForm.phoneNumber}
                  onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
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
                    value={editForm.birthPlace}
                    onChange={(e) => setEditForm({ ...editForm, birthPlace: e.target.value })}
                    placeholder="Kota lahir"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Tanggal Lahir</label>
                  <input
                    required
                    type="date"
                    value={editForm.birthDate}
                    onChange={(e) => setEditForm({ ...editForm, birthDate: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Jenis Kelamin</label>
                  <select
                    value={editForm.gender}
                    onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="MALE">Laki-laki (Male)</option>
                    <option value="FEMALE">Perempuan (Female)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Program Studi Pilihan</label>
                  <select
                    value={editForm.prodiSelected}
                    onChange={(e) => setEditForm({ ...editForm, prodiSelected: e.target.value })}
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
                  onClick={() => setShowEditModal(false)}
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
      )}

      {/* MODAL: TAMBAH RIWAYAT PENDIDIKAN */}
      {showAddEduModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-base text-gray-900">Tambah Riwayat Pendidikan</h3>
              <button onClick={() => setShowAddEduModal(false)} className="text-gray-400 hover:text-gray-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateEducation} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Tingkat Pendidikan</label>
                <select
                  value={newEdu.level}
                  onChange={(e) => setNewEdu({ ...newEdu, level: e.target.value })}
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
                  onChange={(e) => setNewEdu({ ...newEdu, institutionName: e.target.value })}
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
                    onChange={(e) => setNewEdu({ ...newEdu, major: e.target.value })}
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
                    onChange={(e) => setNewEdu({ ...newEdu, graduationYear: Number(e.target.value) })}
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
                    onChange={(e) => setNewEdu({ ...newEdu, gpaScore: Number(e.target.value) })}
                    placeholder="Contoh: 88.5"
                    className="w-full border rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Kota / Kabupaten</label>
                  <input
                    type="text"
                    value={newEdu.city}
                    onChange={(e) => setNewEdu({ ...newEdu, city: e.target.value })}
                    placeholder="Kota Malang"
                    className="w-full border rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowAddEduModal(false)} className="px-4 py-2 border rounded-lg font-bold text-gray-600 hover:bg-gray-50">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow">Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPendaftaran() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Memuat dashboard pendaftaran...</div>}>
      <DashboardPendaftaranContent />
    </Suspense>
  );
}