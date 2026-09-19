'use client';

import React, { useState } from 'react';
import { Course } from '@/type';

interface StudentCoursesTabProps {
  courses: Course[];
  studentProdi: string;
}

export default function StudentCoursesTab({
  courses,
  studentProdi,
}: StudentCoursesTabProps) {
  const [selectedSemester, setSelectedSemester] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const semesters = ['ALL', '1', '2', '3', '4', '5', '6'];

  const filteredCourses = courses.filter((c) => {
    const matchesSemester =
      selectedSemester === 'ALL' || String(c.semester) === selectedSemester;
    const matchesSearch =
      !searchQuery ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.prodi.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSemester && matchesSearch;
  });

  const totalSks = filteredCourses.reduce((sum, c) => sum + (c.sks || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-purple-100/80 text-purple-800 text-[10px] font-extrabold uppercase tracking-wide mb-1">
            Kurikulum Terbuka
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>📚</span> Kurikulum & Mata Kuliah
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Daftar silabus mata kuliah dan bobot kredit SKS program studi {studentProdi || 'Poltekkes'}.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-purple-50 border border-purple-200/60 text-right">
            <span className="text-[10px] font-bold text-purple-600 block uppercase">Total Beban</span>
            <span className="text-sm font-black text-purple-900">{totalSks} SKS</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Semester Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {semesters.map((sem) => (
            <button
              key={sem}
              onClick={() => setSelectedSemester(sem)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                selectedSemester === sem
                  ? 'bg-purple-600 text-white shadow-sm shadow-purple-500/20'
                  : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {sem === 'ALL' ? 'Semua Semester' : `Semester ${sem}`}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <input
            type="text"
            placeholder="Cari mata kuliah atau kode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition shadow-2xs"
          />
          <svg className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Courses Cards Grid */}
      {filteredCourses.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-white border border-dashed border-slate-200 p-8 space-y-2">
          <span className="text-3xl block">📖</span>
          <p className="text-sm font-bold text-slate-800">Mata Kuliah Tidak Ditemukan</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Tidak ada mata kuliah yang cocok dengan filter atau pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="p-5 rounded-3xl bg-white border border-slate-200/80 hover:border-purple-300 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-purple-50 text-purple-700 font-mono text-[10px] font-black tracking-wide border border-purple-100">
                    {course.code}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">
                    Semester {course.semester || 1}
                  </span>
                </div>

                <h4 className="text-sm font-black text-slate-900 leading-snug">
                  {course.name}
                </h4>

                <p className="text-xs text-slate-500 mt-1 font-medium">
                  {course.prodi}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  Mata Kuliah Wajib
                </span>
                <span className="font-extrabold text-purple-700 text-xs">
                  {course.sks} SKS
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
