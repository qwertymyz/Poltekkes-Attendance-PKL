import { Student, Course, Schedule, EventItem, AttendanceRecord, User, EducationHistory } from '../type';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function getAuthToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
}

export function setAuthToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
  }
}

export function removeAuthToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message 
      ? (Array.isArray(data.message) ? data.message.join(', ') : data.message)
      : `HTTP Error ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Auth API
  auth: {
    login: async (email: string, password: string) => {
      const res = await request<{
        success: boolean;
        message: string;
        data: { token: string; user: User };
      }>('/auth', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (res.data?.token) {
        setAuthToken(res.data.token);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
      }
      return res;
    },
  },

  // Students API
  students: {
    getAll: async (params?: { page?: number; limit?: number; search?: string; gender?: string; prodi?: string; status?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.append('page', String(params.page));
      if (params?.limit) query.append('limit', String(params.limit));
      if (params?.search) query.append('search', params.search);
      if (params?.gender) query.append('gender', params.gender);
      if (params?.prodi) query.append('prodi', params.prodi);
      if (params?.status) query.append('status', params.status);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request<{ success: boolean; data: Student[]; meta?: any }>(`/students${queryString}`);
    },
    getById: async (id: string) => {
      return request<{ success: boolean; data: Student }>(`/students/${id}`);
    },
    getMe: async () => {
      return request<{ success: boolean; data: Student }>('/students/me');
    },
    create: async (studentData: {
      email: string;
      password: string;
      fullName: string;
      phoneNumber: string;
      birthPlace: string;
      birthDate: string;
      gender: string;
      prodiSelected: string;
      tahunAjaran: string;
    }) => {
      return request<{ success: boolean; message: string; data: Student }>('/students', {
        method: 'POST',
        body: JSON.stringify(studentData),
      });
    },
    update: async (id: string, updateData: Partial<Student>) => {
      return request<{ success: boolean; message: string; data: Student }>(`/students/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
    },
    delete: async (id: string) => {
      return request<{ success: boolean; message: string }>(`/students/${id}`, {
        method: 'DELETE',
      });
    },
    uploadAvatar: async (id: string, file: File) => {
      const token = getAuthToken();
      const formData = new FormData();
      formData.append('file', file);

      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${BASE_URL}/students/${id}/avatar`, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const errorMsg = data.message
          ? (Array.isArray(data.message) ? data.message.join(', ') : data.message)
          : `HTTP Error ${response.status}`;
        throw new Error(errorMsg);
      }
      return data as { success: boolean; message: string; data: Student };
    },
  },

  // Courses API
  courses: {
    getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.append('page', String(params.page));
      if (params?.limit) query.append('limit', String(params.limit));
      if (params?.search) query.append('search', params.search);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request<{ success: boolean; data: Course[]; meta?: any }>(`/courses${queryString}`);
    },
    getById: async (id: string) => {
      return request<{ success: boolean; data: Course }>(`/courses/${id}`);
    },
    create: async (courseData: { code: string; name: string; sks: number; prodi: string; semester: number }) => {
      return request<{ success: boolean; message: string; data: Course }>('/courses', {
        method: 'POST',
        body: JSON.stringify(courseData),
      });
    },
    update: async (id: string, updateData: Partial<Course>) => {
      return request<{ success: boolean; message: string; data: Course }>(`/courses/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
    },
    delete: async (id: string) => {
      return request<{ success: boolean; message: string }>(`/courses/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // Schedules API
  schedules: {
    getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.append('page', String(params.page));
      if (params?.limit) query.append('limit', String(params.limit));
      if (params?.search) query.append('search', params.search);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request<{ success: boolean; data: Schedule[]; meta?: any }>(`/schedules${queryString}`);
    },
    getById: async (id: string) => {
      return request<{ success: boolean; data: Schedule }>(`/schedules/${id}`);
    },
    create: async (scheduleData: {
      courseId: string;
      day: string;
      startTime: string;
      endTime: string;
      room: string;
      lecturer: string;
    }) => {
      return request<{ success: boolean; message: string; data: Schedule }>('/schedules', {
        method: 'POST',
        body: JSON.stringify(scheduleData),
      });
    },
    update: async (id: string, updateData: Partial<Schedule>) => {
      return request<{ success: boolean; message: string; data: Schedule }>(`/schedules/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
    },
    delete: async (id: string) => {
      return request<{ success: boolean; message: string }>(`/schedules/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // Events API
  events: {
    getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.append('page', String(params.page));
      if (params?.limit) query.append('limit', String(params.limit));
      if (params?.search) query.append('search', params.search);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request<{ success: boolean; data: EventItem[]; meta?: any }>(`/events${queryString}`);
    },
    getById: async (id: string) => {
      return request<{ success: boolean; data: EventItem }>(`/events/${id}`);
    },
    create: async (eventData: { title: string; date: string; durationMin?: number; scheduleId?: string }) => {
      return request<{ success: boolean; message: string; data: EventItem }>('/events', {
        method: 'POST',
        body: JSON.stringify(eventData),
      });
    },
    update: async (id: string, updateData: Partial<EventItem>) => {
      return request<{ success: boolean; message: string; data: EventItem }>(`/events/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
    },
    toggle: async (id: string) => {
      return request<{ success: boolean; message: string; data: EventItem }>(`/events/${id}/toggle`, {
        method: 'PATCH',
      });
    },
    delete: async (id: string) => {
      return request<{ success: boolean; message: string }>(`/events/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // Attendances API
  attendances: {
    scan: async (eventId: string) => {
      return request<{ success: boolean; message: string; data: AttendanceRecord }>('/attendances/scan', {
        method: 'POST',
        body: JSON.stringify({ eventId }),
      });
    },
    getByEvent: async (eventId: string, params?: { page?: number; limit?: number; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.append('page', String(params.page));
      if (params?.limit) query.append('limit', String(params.limit));
      if (params?.search) query.append('search', params.search);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request<{ success: boolean; data: AttendanceRecord[]; meta?: any }>(`/attendances/event/${eventId}${queryString}`);
    },
    getMe: async (params?: { page?: number; limit?: number; search?: string; sortBy?: string; sortOrder?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.append('page', String(params.page));
      if (params?.limit) query.append('limit', String(params.limit));
      if (params?.search) query.append('search', params.search);
      query.append('sortBy', params?.sortBy || 'scannedAt');
      if (params?.sortOrder) query.append('sortOrder', params.sortOrder);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request<{ success: boolean; data: AttendanceRecord[]; meta?: any }>(`/attendances/me${queryString}`);
    },
  },

  // Education Histories API
  educationHistories: {
    getByStudent: async (studentId: string) => {
      return request<{ success: boolean; data: EducationHistory[] }>(`/education-histories/student/${studentId}`);
    },
    create: async (data: {
      studentId: string;
      level: string;
      institutionName: string;
      major?: string;
      graduationYear?: number;
      gpaScore?: number;
      city?: string;
    }) => {
      return request<{ success: boolean; message: string; data: EducationHistory }>('/education-histories', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    delete: async (id: string) => {
      return request<{ success: boolean; message: string }>(`/education-histories/${id}`, {
        method: 'DELETE',
      });
    },
  },
};
