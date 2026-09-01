'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, removeAuthToken } from '../../lib/api';
import { Student, Course, EventItem } from '../../type';
import { DUMMY_MAHASISWA } from '../data/data';

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const namaUser = searchParams.get('nama') || 'User';
  const inisialNama = namaUser.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();

  // Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'courses' | 'events'>('overview');

  // Students CRUD state
  const [students, setStudents] = useState<Student[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showEditStudentModal, setShowEditStudentModal] = useState<Student | null>(null);
  const [newStudent, setNewStudent] = useState({
    email: '', password: '', fullName: '', phoneNumber: '', birthPlace: '', birthDate: '', gender: 'MALE', prodiSelected: 'D3 Keperawatan', tahunAjaran: '2026/2027'
  });

  // Courses CRUD state
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseSearch, setCourseSearch] = useState('');
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState<Course | null>(null);
  const [newCourse, setNewCourse] = useState({ code: '', name: '', sks: 3, prodi: 'D3 Keperawatan', semester: 1 });



  // Events CRUD state
  const [events, setEvents] = useState<EventItem[]>([]);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', date: new Date().toISOString().slice(0, 16), durationMin: 60 });

  const [loading, setLoading] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('user');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setCurrentUserRole(parsed.role || null);
        } catch {}
      }
    }
  }, []);

  // Fetch Data Functions
  const fetchStudents = async () => {
    try {
      const res = await api.students.getAll({ search: studentSearch });
      if (res.success && res.data) setStudents(res.data);
    } catch {
      // Fallback local mock data
      setStudents(DUMMY_MAHASISWA.map((m, i) => ({
        id: String(m.id),
        userId: `user-${m.id}`,
        nrm: m.nrm,
        fullName: m.nama,
        phoneNumber: '08123456789',
        birthPlace: 'Malang',
        birthDate: '2005-01-01',
        gender: i % 2 === 0 ? 'MALE' : 'FEMALE',
        prodiSelected: m.prodi,
        tahunAjaran: '2026/2027',
        status: m.status === 'Diterima' ? 'REGISTERED' : 'SUBMITTED',
      })));
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await api.courses.getAll({ search: courseSearch });
      if (res.success && res.data) setCourses(res.data);
    } catch {
      setCourses([
        { id: '1', code: 'KPR101', name: 'Keperawatan Dasar I', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '2', code: 'FRM102', name: 'Farmakologi Dasar', sks: 2, prodi: 'D3 Farmasi', semester: 1 },
      ]);
    }
  };



  const fetchEvents = async () => {
    try {
      const res = await api.events.getAll();
      if (res.success && res.data) setEvents(res.data);
    } catch {
      setEvents([
        { id: '1', title: 'Pertemuan 1 - Praktikum Keperawatan', date: '2026-08-31T08:00', durationMin: 60, isActive: true }
      ]);
    }
  };

  useEffect(() => {
    if (activeTab === 'students') fetchStudents();
    if (activeTab === 'courses') fetchCourses();
    if (activeTab === 'events') fetchEvents();
  }, [activeTab]);

  // Student Actions
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.students.create(newStudent);
      alert('Mahasiswa berhasil ditambahkan!');
      setShowAddStudentModal(false);
      fetchStudents();
    } catch (err: any) {
      alert(`Gagal membuat mahasiswa: ${err.message}`);
    }
  };

  const handleUpdateStudentStatus = async (studentId: string, status: any, nim?: string) => {
    try {
      await api.students.update(studentId, { status, ...(nim && { nim }) });
      alert('Status mahasiswa berhasil diperbarui!');
      setShowEditStudentModal(null);
      fetchStudents();
    } catch (err: any) {
      alert(`Gagal memperbarui status: ${err.message}`);
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data mahasiswa ini?')) return;
    try {
      await api.students.delete(studentId);
      alert('Mahasiswa berhasil dihapus!');
      fetchStudents();
    } catch (err: any) {
      alert(`Gagal menghapus: ${err.message}`);
    }
  };

  // Course Actions
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUserRole && currentUserRole !== 'ADMIN') {
      alert('Akses Ditolak: Akun Anda terdaftar sebagai Mahasiswa dan tidak memiliki hak akses Admin untuk menambah mata kuliah. Silakan login menggunakan akun Pegawai / Admin (bambang@poltekkeswhn.ac.id).');
      return;
    }
    try {
      await api.courses.create(newCourse);
      alert('Mata kuliah berhasil ditambahkan!');
      setShowAddCourseModal(false);
      fetchCourses();
    } catch (err: any) {
      if (err.message?.includes('Forbidden resource')) {
        alert('Gagal membuat mata kuliah: Akses Ditolak (Forbidden Resource). Akun Anda tidak memiliki hak akses Admin. Silakan login sebagai Pegawai/Admin (bambang@poltekkeswhn.ac.id).');
      } else {
        alert(`Gagal membuat mata kuliah: ${err.message}`);
      }
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Hapus mata kuliah ini?')) return;
    try {
      await api.courses.delete(courseId);
      alert('Mata kuliah dihapus!');
      fetchCourses();
    } catch (err: any) {
      alert(`Gagal menghapus: ${err.message}`);
    }
  };

  // Logout Action
  const handleLogout = () => {
    removeAuthToken();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-10">
      
      {/* NAVBAR */}
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm border-b">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded bg-blue-700 flex items-center justify-center font-bold text-white text-base">W</div>
          <div>
            <span className="font-extrabold text-gray-800 text-sm block">POLTEKKES WIRA HUSADA</span>
            <span className="text-[10px] text-gray-400 font-medium">Sistem Informasi Akademik & Presensi</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-600 uppercase">{namaUser}</span>
            {currentUserRole && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                currentUserRole === 'ADMIN' ? 'bg-purple-100 text-purple-700 border border-purple-300' : 'bg-green-100 text-green-700 border border-green-300'
              }`}>
                {currentUserRole}
              </span>
            )}
          </div>
          <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow">
            {inisialNama}
          </div>
          <button
            onClick={handleLogout}
            className="ml-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition"
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* STUDENT NOTICE BANNER */}
      {currentUserRole === 'STUDENT' && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-xs text-amber-800 flex items-center justify-between">
          <span>⚠️ <strong>Mode Mahasiswa:</strong> Anda sedang login sebagai Mahasiswa. Penambahan dan pengubahan mata kuliah/mahasiswa hanya dapat dilakukan oleh akun <strong>Admin/Pegawai</strong>.</span>
        </div>
      )}

      {/* NAVIGATION TABS */}
      <div className="bg-white border-b border-gray-200 px-6 py-2">
        <div className="max-w-6xl mx-auto flex gap-2 overflow-x-auto">
          {[
            { id: 'overview', label: '📊 Ringkasan' },
            { id: 'students', label: '🎓 Data Mahasiswa (CRUD)' },
            { id: 'courses', label: '📚 Mata Kuliah (CRUD)' },
            { id: 'events', label: '📋 Presensi & Event' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-600 text-white p-5 rounded-xl shadow-sm">
                <p className="text-xs uppercase font-bold opacity-80">Total Mahasiswa Active</p>
                <h3 className="text-3xl font-extrabold mt-2">128</h3>
                <p className="text-xs mt-3 opacity-70">Tahun Ajaran 2026/2027</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs uppercase font-bold text-gray-400">Total Mata Kuliah</p>
                <h3 className="text-3xl font-extrabold mt-2 text-gray-800">14</h3>
                <p className="text-xs mt-3 text-blue-600 font-medium">3 Program Studi</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs uppercase font-bold text-gray-400">Sistem Presensi</p>
                <h3 className="text-3xl font-extrabold mt-2 text-green-600">Aktif</h3>
                <p className="text-xs mt-3 text-green-600 font-medium">QR Code Scanner Ready</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fitur Manajemen Utama</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button onClick={() => setActiveTab('students')} className="p-4 hover:bg-blue-50 rounded-xl transition border border-gray-100 flex flex-col items-center text-center">
                  <span className="text-3xl mb-2">🎓</span>
                  <span className="text-xs font-bold text-gray-800">Kelola Mahasiswa</span>
                </button>
                <button onClick={() => setActiveTab('courses')} className="p-4 hover:bg-blue-50 rounded-xl transition border border-gray-100 flex flex-col items-center text-center">
                  <span className="text-3xl mb-2">📚</span>
                  <span className="text-xs font-bold text-gray-800">Kelola Matkul</span>
                </button>
                <button onClick={() => setActiveTab('events')} className="p-4 hover:bg-blue-50 rounded-xl transition border border-gray-100 flex flex-col items-center text-center">
                  <span className="text-3xl mb-2">📋</span>
                  <span className="text-xs font-bold text-gray-800">Presensi & QR</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENTS CRUD */}
        {activeTab === 'students' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Data Mahasiswa</h3>
                <p className="text-xs text-gray-500">Manajemen akun, NIM, status verifikasi PMB, dan QR Code</p>
              </div>
              <button
                onClick={() => setShowAddStudentModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow transition"
              >
                + Tambah Mahasiswa Baru
              </button>
            </div>

            {/* Filter & Search */}
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Cari nama / NRM / email..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 text-xs"
              />
              <button onClick={fetchStudents} className="bg-gray-100 hover:bg-gray-200 text-xs font-bold px-4 py-2 rounded-lg border">
                Cari
              </button>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b font-bold text-gray-600 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">NRM / NIM</th>
                    <th className="p-3">Nama Lengkap</th>
                    <th className="p-3">Prodi</th>
                    <th className="p-3">Status PMB</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono font-bold text-blue-700">
                        {s.nrm}
                        {s.nim && <span className="block text-[10px] text-gray-400 font-normal">NIM: {s.nim}</span>}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-blue-100 border border-blue-200 overflow-hidden flex items-center justify-center font-bold text-blue-700 text-xs shrink-0">
                            {s.avatarUrl ? (
                              <img src={s.avatarUrl} alt={s.fullName} className="w-full h-full object-cover" />
                            ) : (
                              s.fullName[0]?.toUpperCase() || 'U'
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 block">{s.fullName}</span>
                            <span className="text-[10px] text-gray-400">{s.user?.email || 'email@mail.com'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">{s.prodiSelected}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.status === 'REGISTERED' ? 'bg-green-100 text-green-700' :
                          s.status === 'VERIFIED' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => setShowEditStudentModal(s)}
                          className="bg-gray-100 hover:bg-gray-200 text-blue-600 px-2.5 py-1 rounded text-[11px] font-bold"
                        >
                          Edit Status
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(s.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded text-[11px] font-bold"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: COURSES CRUD */}
        {activeTab === 'courses' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Data Mata Kuliah</h3>
                <p className="text-xs text-gray-500">Kelola daftar kurikulum mata kuliah Poltekkes</p>
              </div>
              <button
                onClick={() => setShowAddCourseModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow"
              >
                + Tambah Mata Kuliah
              </button>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b font-bold text-gray-600 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Kode</th>
                    <th className="p-3">Nama Mata Kuliah</th>
                    <th className="p-3">SKS</th>
                    <th className="p-3">Prodi</th>
                    <th className="p-3">Semester</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {courses.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono font-bold text-blue-700">{c.code}</td>
                      <td className="p-3 font-bold text-gray-900">{c.name}</td>
                      <td className="p-3">{c.sks} SKS</td>
                      <td className="p-3">{c.prodi}</td>
                      <td className="p-3">Semester {c.semester}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteCourse(c.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 px-2 py-1 rounded text-[11px] font-bold"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: EVENTS & PRESENSI */}
        {activeTab === 'events' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
            <h3 className="font-extrabold text-base text-gray-900 border-b pb-3">Event Presensi Mahasiswa</h3>
            <div className="space-y-3">
              {events.map((ev) => (
                <div key={ev.id} className="border border-gray-200 p-4 rounded-xl flex justify-between items-center bg-white shadow-sm">
                  <div>
                    <h4 className="font-bold text-sm text-gray-900">{ev.title}</h4>
                    <p className="text-xs text-gray-500">📅 {new Date(ev.date).toLocaleString('id-ID')} | Durasi: {ev.durationMin} Menit</p>
                  </div>
                  <button className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">
                    📱 QR Scanner Scan
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* MODAL: TAMBAH MAHASISWA */}
      {showAddStudentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-base border-b pb-2">Tambah Mahasiswa Baru</h3>
            <form onSubmit={handleCreateStudent} className="space-y-3 text-xs">
              <div>
                <label className="font-bold">Nama Lengkap</label>
                <input required type="text" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, fullName: e.target.value})} />
              </div>
              <div>
                <label className="font-bold">Email</label>
                <input required type="email" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} />
              </div>
              <div>
                <label className="font-bold">Password</label>
                <input required type="password" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, password: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold">No Telepon</label>
                  <input required type="text" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, phoneNumber: e.target.value})} />
                </div>
                <div>
                  <label className="font-bold">Tempat Lahir</label>
                  <input required type="text" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, birthPlace: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="font-bold">Tanggal Lahir</label>
                <input required type="date" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, birthDate: e.target.value})} />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowAddStudentModal(false)} className="px-3 py-1.5 border rounded">Batal</button>
                <button type="submit" className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TAMBAH MATA KULIAH */}
      {showAddCourseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-base border-b pb-2">Tambah Mata Kuliah Baru</h3>
            <form onSubmit={handleCreateCourse} className="space-y-3 text-xs">
              <div>
                <label className="font-bold">Kode Matkul</label>
                <input required type="text" placeholder="Contoh: KPR101" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewCourse({...newCourse, code: e.target.value})} />
              </div>
              <div>
                <label className="font-bold">Nama Mata Kuliah</label>
                <input required type="text" className="w-full border rounded p-2 mt-1" onChange={(e) => setNewCourse({...newCourse, name: e.target.value})} />
              </div>
              <div>
                <label className="font-bold">Program Studi</label>
                <select
                  value={newCourse.prodi}
                  onChange={(e) => setNewCourse({...newCourse, prodi: e.target.value})}
                  className="w-full border rounded p-2 mt-1 bg-white"
                >
                  <option value="D3 Keperawatan">D3 Keperawatan</option>
                  <option value="D3 Farmasi">D3 Farmasi</option>
                  <option value="D4 Fisioterapi">D4 Fisioterapi</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold">SKS</label>
                  <input required type="number" min="1" max="6" value={newCourse.sks} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewCourse({...newCourse, sks: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="font-bold">Semester</label>
                  <input required type="number" min="1" max="8" value={newCourse.semester} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewCourse({...newCourse, semester: Number(e.target.value)})} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowAddCourseModal(false)} className="px-3 py-1.5 border rounded">Batal</button>
                <button type="submit" className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT STATUS MAHASISWA & ASSIGN NIM */}
      {showEditStudentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="border-b pb-2 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-base text-gray-900">Confirm / Edit Status Mahasiswa</h3>
                <p className="text-xs text-gray-500">{showEditStudentModal.fullName} ({showEditStudentModal.nrm})</p>
              </div>
              <button onClick={() => setShowEditStudentModal(null)} className="text-gray-400 hover:text-gray-600 font-bold">✕</button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const status = (form.elements.namedItem('status') as HTMLSelectElement).value;
                const nim = (form.elements.namedItem('nim') as HTMLInputElement).value;
                handleUpdateStudentStatus(showEditStudentModal.id, status, nim);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="font-bold block mb-1">Status PMB / Verifikasi</label>
                <select
                  name="status"
                  defaultValue={showEditStudentModal.status || 'SUBMITTED'}
                  className="w-full border rounded-lg p-2 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="SUBMITTED">SUBMITTED (Pendaftaran Masuk)</option>
                  <option value="VERIFIED">VERIFIED (Berkas Diverifikasi)</option>
                  <option value="TEST_PASSED">TEST_PASSED (Lulus Tes PMB)</option>
                  <option value="REGISTERED">REGISTERED (Resmi Mahasiswa / Diterima)</option>
                  <option value="REJECTED">REJECTED (Ditolak)</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Nomor Induk Mahasiswa (NIM)</label>
                <input
                  name="nim"
                  type="text"
                  defaultValue={showEditStudentModal.nim || ''}
                  placeholder="Contoh: 202611001 (Isi jika resmi diterima)"
                  className="w-full border rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-[11px] text-blue-800">
                💡 Mengubah status menjadi <strong>REGISTERED</strong> akan mengonfirmasi akun mahasiswa dan membuka akses penuh ke SIAKAD.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditStudentModal(null)}
                  className="px-4 py-2 border rounded-lg font-bold text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow"
                >
                  Simpan Perubahan Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardSIAKAD() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Memuat dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
