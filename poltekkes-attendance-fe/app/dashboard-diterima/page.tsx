'use client';

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, removeAuthToken } from '@/lib/api';
import { Course, EventItem, Schedule, AttendanceRecord, Student } from '@/type';

import StudentSidebar, { StudentTabType } from './components/StudentSidebar';
import StudentHeader from './components/StudentHeader';
import StudentOverviewTab from './components/StudentOverviewTab';
import StudentScheduleTab from './components/StudentScheduleTab';
import StudentAttendanceTab from './components/StudentAttendanceTab';
import StudentCoursesTab from './components/StudentCoursesTab';
import StudentProfileTab from './components/StudentProfileTab';

function DashboardDiterimaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL Params or local fallback
  const paramNama = searchParams.get('nama') || '';

  // Tab State
  const [activeTab, setActiveTab] = useState<StudentTabType>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Data States
  const [student, setStudent] = useState<Student | null>(null);
  const [studentName, setStudentName] = useState<string>(paramNama || 'Mahasiswa');
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [attendances, setAttendances] = useState<AttendanceRecord[]>([]);

  // Loading States
  const [loadingSchedule, setLoadingSchedule] = useState<boolean>(false);
  const [loadingAttendance, setLoadingAttendance] = useState<boolean>(false);

  // 1. Fetch Student Profile
  const fetchStudentProfile = useCallback(async () => {
    try {
      const res = await api.students.getMe();
      if (res.success && res.data) {
        setStudent(res.data);
        if (res.data.fullName) setStudentName(res.data.fullName);
      }
    } catch {
      // Fallback from localStorage
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('user');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed.student) {
              setStudent(parsed.student);
              setStudentName(parsed.student.fullName || paramNama || 'Mahasiswa');
            } else if (parsed.name) {
              setStudentName(parsed.name);
            }
          } catch {}
        }
      }
    }
  }, [paramNama]);

  // 2. Fetch Schedules
  const fetchSchedules = useCallback(async () => {
    setLoadingSchedule(true);
    try {
      const res = await api.schedules.getAll();
      if (res.success && res.data) {
        setSchedules(res.data);
      }
    } catch {
      // Fallback sample data if backend endpoint empty
      setSchedules([
        {
          id: 'sch-1',
          courseId: 'c-1',
          course: { id: 'c-1', code: 'KPR101', name: 'Keperawatan Medikal Bedah I', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
          day: 'MONDAY',
          startTime: '08:00',
          endTime: '10:30',
          room: 'Lab Keperawatan A',
          lecturer: 'Ns. Siti Rahmawati, M.Kep.',
        },
        {
          id: 'sch-2',
          courseId: 'c-2',
          course: { id: 'c-2', code: 'FRM102', name: 'Farmakologi Dasar & Terapi', sks: 2, prodi: 'D3 Keperawatan', semester: 1 },
          day: 'TUESDAY',
          startTime: '10:00',
          endTime: '11:40',
          room: 'Ruang Teori 204',
          lecturer: 'Apt. Budi Santoso, M.Farm.',
        },
        {
          id: 'sch-3',
          courseId: 'c-3',
          course: { id: 'c-3', code: 'KPR103', name: 'Anatomi dan Fisiologi Manusia', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
          day: 'WEDNESDAY',
          startTime: '08:00',
          endTime: '10:30',
          room: 'Ruang Kuliah Besar 1',
          lecturer: 'dr. Haryono, Sp.PD.',
        },
        {
          id: 'sch-4',
          courseId: 'c-4',
          course: { id: 'c-4', code: 'KPR104', name: 'Etika Keperawatan & Hukum Kesehatan', sks: 2, prodi: 'D3 Keperawatan', semester: 1 },
          day: 'THURSDAY',
          startTime: '13:00',
          endTime: '14:40',
          room: 'Ruang Teori 102',
          lecturer: 'Ns. Dewi Anggraini, S.Kep.',
        },
        {
          id: 'sch-5',
          courseId: 'c-5',
          course: { id: 'c-5', code: 'KPR105', name: 'Praktikum Keterampilan Dasar', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
          day: 'FRIDAY',
          startTime: '08:00',
          endTime: '11:00',
          room: 'Lab Keperawatan Terpadu',
          lecturer: 'Ns. Hendra Wijaya, M.Kep.',
        },
      ]);
    } finally {
      setLoadingSchedule(false);
    }
  }, []);

  // 3. Fetch Events & My Attendances
  const fetchAttendanceData = useCallback(async () => {
    setLoadingAttendance(true);
    try {
      const [eventsRes, attRes] = await Promise.all([
        api.events.getAll().catch(() => ({ success: false, data: [] })),
        api.attendances.getMe({ sortBy: 'scannedAt', sortOrder: 'desc' }).catch((err) => {
          console.error('Gagal mengambil data riwayat presensi:', err);
          return { success: false, data: [] };
        }),
      ]);

      if (eventsRes.success && eventsRes.data) {
        setEvents(eventsRes.data);
      } else {
        setEvents([
          {
            id: 'ev-sample-1',
            title: 'Sesi Pertemuan 1 - Keperawatan Medikal Bedah',
            date: new Date().toISOString(),
            durationMin: 60,
            isActive: true,
          },
        ]);
      }

      if (attRes.success && attRes.data) {
        setAttendances(attRes.data);
      }
    } finally {
      setLoadingAttendance(false);
    }
  }, []);

  // 4. Fetch Courses
  const fetchCourses = useCallback(async () => {
    try {
      const res = await api.courses.getAll();
      if (res.success && res.data) {
        setCourses(res.data);
      }
    } catch {
      setCourses([
        { id: '1', code: 'KPR101', name: 'Keperawatan Medikal Bedah I', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '2', code: 'FRM102', name: 'Farmakologi Dasar & Terapi', sks: 2, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '3', code: 'KPR103', name: 'Anatomi dan Fisiologi Manusia', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '4', code: 'KPR104', name: 'Etika Keperawatan & Hukum Kesehatan', sks: 2, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '5', code: 'KPR105', name: 'Praktikum Keterampilan Dasar', sks: 3, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '6', code: 'GEN101', name: 'Pancasila & Kewarganegaraan', sks: 2, prodi: 'D3 Keperawatan', semester: 1 },
        { id: '7', code: 'GEN102', name: 'Bahasa Indonesia Akademik', sks: 2, prodi: 'D3 Keperawatan', semester: 1 },
      ]);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchStudentProfile();
    fetchSchedules();
    fetchAttendanceData();
    fetchCourses();
  }, [fetchStudentProfile, fetchSchedules, fetchAttendanceData, fetchCourses]);

  // Handle Logout
  const handleLogout = () => {
    removeAuthToken();
    router.push('/');
  };

  // Helper validasi event aktif dan belum kedaluwarsa
  const isEventActive = (e: EventItem) => {
    if (!e.isActive) return false;
    const endTime = new Date(e.date).getTime() + (e.durationMin || 30) * 60 * 1000;
    return Date.now() <= endTime;
  };

  // Active events count for header badge
  const activeEventsCount = events.filter(isEventActive).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col lg:flex-row">
      {/* 1. DIGITS Student Sidebar */}
      <StudentSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentName={studentName}
        nimOrNrm={student?.nim || student?.nrm || ''}
        prodi={student?.prodiSelected || ''}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        onLogout={handleLogout}
      />

      {/* 2. Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Sticky Header */}
        <StudentHeader
          activeTab={activeTab}
          studentName={studentName}
          nimOrNrm={student?.nim || student?.nrm || ''}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onQuickScanClick={() => setActiveTab('attendance')}
          activeEventsCount={activeEventsCount}
        />

        {/* Dynamic Tab Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <StudentOverviewTab
              student={student}
              studentName={studentName}
              schedules={schedules}
              courses={courses}
              events={events}
              attendances={attendances}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenScanner={() => setActiveTab('attendance')}
            />
          )}

          {activeTab === 'schedule' && (
            <StudentScheduleTab
              schedules={schedules}
              loading={loadingSchedule}
              onRefresh={fetchSchedules}
            />
          )}

          {activeTab === 'attendance' && (
            <StudentAttendanceTab
              events={events}
              attendances={attendances}
              loading={loadingAttendance}
              onRefresh={fetchAttendanceData}
            />
          )}

          {activeTab === 'courses' && (
            <StudentCoursesTab
              courses={courses}
              studentProdi={student?.prodiSelected || ''}
            />
          )}

          {activeTab === 'profile' && (
            <StudentProfileTab
              student={student}
              studentName={studentName}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function DashboardDiterimaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-center">
          <div className="space-y-4">
            <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-white font-bold text-sm tracking-wide">
              Memuat Portal Akademik DIGITS...
            </p>
          </div>
        </div>
      }
    >
      <DashboardDiterimaContent />
    </Suspense>
  );
}
