'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, removeAuthToken } from '../../lib/api';
import { Student, Course, EventItem } from '../../type';
import { DUMMY_MAHASISWA } from '../data/data';

// Import Sub-Komponen & Modals dari folder yang sama
import CourseTabContent from './CourseTabContent';
import MataKuliahEditModal from './MataKuliahEditModal';
import EventTabContent from './EventTabContent';
import EventFormModal from './EventFormModal';
import StudentModals from './StudentModals';

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const namaUser = searchParams.get('nama') || 'User';
  const inisialNama = namaUser.split(' ').map((n: string) => n).join('').substring(0, 2).toUpperCase();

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
  const [courseSearch, _setCourseSearch] = useState('');
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [newCourse, setNewCourse] = useState({ code: '', name: '', sks: 3, prodi: 'D3 Keperawatan', semester: 1 });
  const [showEditCourseModal, setShowEditCourseModal] = useState<Course | null>(null);
  const [savingCourse, setSavingCourse] = useState(false);

  // Events CRUD state
  const [events, setEvents] = useState<EventItem[]>([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [savingEvent, setSavingEvent] = useState(false);

  // State Kontrol untuk Modal QR Code & Hitung Mundur Tenggat Waktu
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrEvent, setQrEvent] = useState<EventItem | null>(null);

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
        status: m.status === 'REGISTERED' ? 'REGISTERED' : 'SUBMITTED',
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
        { 
          id: '1', 
          title: 'Pertemuan 1 - Praktikum Keperawatan', 
          date: '2026-08-28T08:00:00.000Z', 
          durationMin: 45, 
          scheduleId: 'a2fe75f7-a277-437a-9c34-c33bada7b784',
          isActive: true // Memperbaiki error missing 'isActive' dari interface TypeScript
        }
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
      alert('Akses Ditolak: Akun Anda tidak memiliki hak akses Admin.');
      return;
    }
    try {
      await api.courses.create(newCourse);
      alert('Mata kuliah berhasil ditambahkan!');
      setShowAddCourseModal(false);
      fetchCourses();
    } catch (err: any) {
      alert(`Gagal membuat mata kuliah: ${err.message}`);
    }
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditCourseModal) return;
    if (currentUserRole && currentUserRole !== 'ADMIN') {
      alert('Akses Ditolak: Anda tidak memiliki hak akses Admin.');
      return;
    }

    setSavingCourse(true);
    try {
      await api.courses.update(showEditCourseModal.id, {
        code: showEditCourseModal.code,
        name: showEditCourseModal.name,
        sks: Number(showEditCourseModal.sks),
        prodi: showEditCourseModal.prodi,
        semester: Number(showEditCourseModal.semester),
      });

      alert('Mata kuliah berhasil diperbarui!');
      setShowEditCourseModal(null);
      fetchCourses();
    } catch (_err: any) {
      setCourses(prev =>
        prev.map(item => item.id === showEditCourseModal.id ? showEditCourseModal : item)
      );
      alert('Data mata kuliah diperbarui (Lokal State)!');
      setShowEditCourseModal(null);
    } finally {
      setSavingCourse(false);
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

  // Event Actions
  const handleEventSubmit = async (formData: any) => {
    setSavingEvent(true);
    try {
      if (selectedEvent) {
        await api.events.update(selectedEvent.id, formData);
        alert('Event berhasil diperbarui!');
      } else {
        await api.events.create({ ...formData, isActive: true });
        alert('Event presensi baru berhasil dibuat!');
      }
      setShowEventModal(false);
      fetchEvents();
    } catch (_err: any) {
      if (selectedEvent) {
        setEvents(prev => prev.map(ev => ev.id === selectedEvent.id ? { ...ev, ...formData } : ev));
        alert('Event diperbarui (Lokal State)!');
      } else {
        const newLocalEvent = { id: String(Date.now()), ...formData, isActive: true };
        setEvents(prev => [...prev, newLocalEvent]);
        alert('Event baru ditambahkan (Lokal State)!');
      }
      setShowEventModal(false);
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus event presensi ini?')) return;
    try {
      await api.events.delete(eventId);
      alert('Event presensi berhasil dihapus!');
      fetchEvents();
    } catch (err: any) {
      alert(`Gagal menghapus event: ${err.message}`);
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
                <h3 className="text-3xl font-extrabold mt-2 text-gray-800">{courses.length || 14}</h3>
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
                              s.fullName?.toUpperCase() || 'U'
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

        {/* TAB 3: COURSES */}
        {activeTab === 'courses' && (
          <CourseTabContent
            courses={courses}
            onAddClick={() => setShowAddCourseModal(true)}
            onEditClick={(c) => setShowEditCourseModal(c)}
            onDeleteClick={handleDeleteCourse}
          />
        )}

        {/* TAB 4: EVENTS & PRESENSI */}
        {activeTab === 'events' && (
          <EventTabContent
            events={events}
            onAddClick={() => {
              setSelectedEvent(null);
              setShowEventModal(true);
            }}
            onEditClick={(ev: EventItem) => {
              setSelectedEvent(ev);
              setShowEventModal(true);
            }}
            onDeleteClick={handleDeleteEvent}
            onQrClick={(ev: EventItem) => {
              setQrEvent(ev);
              setShowQrModal(true);
            }}
          />
        )}

      </div>

      {/* EXTERNAL COMPONENT MODALS CALL */}
      <MataKuliahEditModal
        show={showEditCourseModal !== null}
        onClose={() => setShowEditCourseModal(null)}
        onSubmit={handleUpdateCourse}
        saving={savingCourse}
        selectedMatkul={showEditCourseModal}
        setSelectedMatkul={setShowEditCourseModal}
      />

      <EventFormModal
        show={showEventModal}
        onClose={() => setShowEventModal(false)}
        onSubmit={handleEventSubmit}
        saving={savingEvent}
        editData={selectedEvent}
      />

      <StudentModals
        showAdd={showAddStudentModal}
        onCloseAdd={() => setShowAddStudentModal(false)}
        onCreateStudent={handleCreateStudent}
        newStudent={newStudent}
        setNewStudent={setNewStudent}
        showEdit={showEditStudentModal}
        onCloseEdit={() => setShowEditStudentModal(null)}
        onUpdateStatus={handleUpdateStudentStatus}
      />

      {/* MODAL: TAMBAH MATA KULIAH BARU */}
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

            {/* INTERACTIVE MODAL: POP-UP SCAN QR CODE ABSENSI */}
      {showQrModal && qrEvent && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border border-gray-100">
            <div>
              <h3 className="font-extrabold text-base text-gray-900">{qrEvent.title}</h3>
              <p className="text-[10px] text-gray-400 font-mono mt-1">ID Jadwal: {qrEvent.scheduleId}</p>
            </div>
            
            <div className="bg-gray-50 border-2 border-dashed border-gray-200 p-4 rounded-xl inline-block mx-auto">
              <img 
                src={`https://qrserver.com{encodeURIComponent(qrEvent.id)}`} 
                alt="QR Code Sesi Absen" 
                className="w-44 h-44 object-contain shadow-xs"
              />
            </div>

            <div className="bg-green-50 border border-green-100 p-3 rounded-xl text-xs text-green-800 font-medium">
              📱 Silakan pindai QR Code di atas melalui Aplikasi Attendance Mahasiswa.
              <span className="block text-[10px] text-green-600 font-bold mt-1">Tenggat Batas Waktu: {qrEvent.durationMin} Menit</span>
            </div>

            <button 
              type="button" 
              onClick={() => { setShowQrModal(false); setQrEvent(null); }} 
              className="w-full bg-gray-950 text-white text-xs font-bold py-2.5 rounded-xl hover:bg-gray-800 transition"
            >
              Tutup Scanner QR
            </button>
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

            


