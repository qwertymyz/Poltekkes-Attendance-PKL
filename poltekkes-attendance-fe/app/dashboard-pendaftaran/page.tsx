'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, removeAuthToken } from '../../lib/api';
import { EducationHistory } from '../../type';
import {
  StudentProfileData,
  EditProfileFormData,
  NewEducationFormData,
  Navbar,
  Sidebar,
  ProfileSummary,
  PersonalDataSection,
  OriginAddressSection,
  EducationHistorySection,
  CompletenessAlert,
  CompletenessWidget,
  EditProfileModal,
  AddEducationModal,
} from './components';

function DashboardPendaftaranContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialName = searchParams.get('nama') || 'Calon Mahasiswa';
  const initialEmail = searchParams.get('email') || 'Data Tidak Tersedia';

  const [studentProfile, setStudentProfile] = useState<StudentProfileData>({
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
  const [newEdu, setNewEdu] = useState<NewEducationFormData>({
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
  const [editForm, setEditForm] = useState<EditProfileFormData>({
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

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col">
      {/* NAVBAR */}
      <Navbar
        fullName={studentProfile.fullName}
        avatarUrl={studentProfile.avatarUrl}
        onLogout={handleLogout}
      />

      {/* BODY UTAMA: SIDEBAR + KONTEN */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* MENU SIDEBAR KIRI */}
        <Sidebar
          onOpenEditModal={handleOpenEditModal}
          onOpenAddEduModal={() => setShowAddEduModal(true)}
          onUploadPhotoClick={() => fileInputRef.current?.click()}
        />

        {/* KONTEN TENGAH & KANAN */}
        <main className="flex-1 p-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* KOLOM INFORMASI PROFIL */}
          <div className="xl:col-span-2 bg-white border border-gray-200 rounded-xl p-6 md:p-8 space-y-6 shadow-sm">
            <ProfileSummary
              studentProfile={studentProfile}
              fileInputRef={fileInputRef}
              onAvatarChange={handleAvatarChange}
              onOpenEditModal={handleOpenEditModal}
            />

            <PersonalDataSection
              studentProfile={studentProfile}
              isOpen={openPersonalData}
              onToggle={() => setOpenPersonalData(!openPersonalData)}
            />

            <OriginAddressSection
              isOpen={openOriginAddress}
              onToggle={() => setOpenOriginAddress(!openOriginAddress)}
            />

            <EducationHistorySection
              educationList={educationList}
              isOpen={openEducationHistory}
              onToggle={() => setOpenEducationHistory(!openEducationHistory)}
              onOpenAddEduModal={() => setShowAddEduModal(true)}
              onDeleteEducation={handleDeleteEducation}
            />

            <CompletenessAlert
              completeness={completeness}
              onOpenEditModal={handleOpenEditModal}
            />
          </div>

          {/* KOLOM KANAN: STATUS PROGRES KELENGKAPAN */}
          <CompletenessWidget
            completeness={completeness}
            onOpenEditModal={handleOpenEditModal}
          />
        </main>
      </div>

      {/* MODAL: EDIT PROFIL */}
      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        editForm={editForm}
        onChange={(e) => setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
        onSubmit={handleSaveProfile}
        saving={saving}
      />

      {/* MODAL: TAMBAH RIWAYAT PENDIDIKAN */}
      <AddEducationModal
        isOpen={showAddEduModal}
        onClose={() => setShowAddEduModal(false)}
        newEdu={newEdu}
        onChange={(fields) => setNewEdu((prev) => ({ ...prev, ...fields }))}
        onSubmit={handleCreateEducation}
      />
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