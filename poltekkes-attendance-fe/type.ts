export type Role = 'STUDENT' | 'ADMIN';
export type Gender = 'MALE' | 'FEMALE';
export type RegistrationStatus = 'SUBMITTED' | 'VERIFIED' | 'TEST_PASSED' | 'REGISTERED' | 'REJECTED';
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export interface User {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  student?: Student;
  admin?: Admin;
}

export interface Student {
  id: string;
  userId: string;
  user?: User;
  nrm: string;
  nim?: string;
  fullName: string;
  phoneNumber: string;
  birthPlace: string;
  birthDate: string;
  gender: Gender;
  prodiSelected: string;
  tahunAjaran: string;
  status: RegistrationStatus;
  qrCodeUrl?: string;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Admin {
  id: string;
  userId: string;
  user?: User;
  fullName: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  sks: number;
  prodi: string;
  semester: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Schedule {
  id: string;
  courseId: string;
  course?: Course;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
  lecturer: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  durationMin: number;
  isActive: boolean;
  qrCodeUrl?: string;
  qrUrl?: string;
  qr?: string;
  scheduleId?: string;
  schedule?: Schedule;
  createdAt?: string;
  updatedAt?: string;
}

export interface AttendanceRecord {
  id: string;
  eventId: string;
  event?: EventItem;
  studentId: string;
  student?: Student;
  scannedAt: string;
}

export interface EducationHistory {
  id: string;
  studentId: string;
  level: string;
  institutionName: string;
  major?: string;
  graduationYear?: number;
  gpaScore?: number;
  city?: string;
  createdAt?: string;
}

// Fallback legacy types for backward compatibility
export interface MahasiswaType {
  id: number;
  nrm: string;
  nama: string;
  email: string;
  prodi: string;
  password: string;
  status: 'Diterima' | 'Belum Diterima';
}

export interface PegawaiType {
  id: number;
  email: string;
  nama: string;
  jabatan: string;
  password: string;
}
