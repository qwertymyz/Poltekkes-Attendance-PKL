'use client';

import React, { useState } from 'react';
import { Schedule } from '@/type';

interface StudentScheduleTabProps {
  schedules: Schedule[];
  loading: boolean;
  onRefresh: () => void;
}

export default function StudentScheduleTab({
  schedules,
  loading,
  onRefresh,
}: StudentScheduleTabProps) {
  const [selectedDay, setSelectedDay] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const daysList = [
    { key: 'ALL', label: 'Semua Hari' },
    { key: 'MONDAY', label: 'Senin' },
    { key: 'TUESDAY', label: 'Selasa' },
    { key: 'WEDNESDAY', label: 'Rabu' },
    { key: 'THURSDAY', label: 'Kamis' },
    { key: 'FRIDAY', label: 'Jumat' },
    { key: 'SATURDAY', label: 'Sabtu' },
  ];

  // Map JS Day of Week to Enum
  const currentDayMap: Record<number, string> = {
    0: 'SUNDAY',
    1: 'MONDAY',
    2: 'TUESDAY',
    3: 'WEDNESDAY',
    4: 'THURSDAY',
    5: 'FRIDAY',
    6: 'SATURDAY',
  };
  const todayEnum = currentDayMap[new Date().getDay()];

  // Filtering
  const filteredSchedules = schedules.filter((sch) => {
    const matchesDay = selectedDay === 'ALL' || sch.day?.toUpperCase() === selectedDay;
    const matchesSearch =
      !searchQuery ||
      sch.course?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sch.course?.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sch.lecturer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sch.room?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDay && matchesSearch;
  });

  const getDayIndo = (dayStr: string) => {
    switch (dayStr?.toUpperCase()) {
      case 'MONDAY': return 'Senin';
      case 'TUESDAY': return 'Selasa';
      case 'WEDNESDAY': return 'Rabu';
      case 'THURSDAY': return 'Kamis';
      case 'FRIDAY': return 'Jumat';
      case 'SATURDAY': return 'Sabtu';
      case 'SUNDAY': return 'Minggu';
      default: return dayStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>📅</span> Jadwal Perkuliahan Mingguan
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Pantau susunan jam perkuliahan, ruangan kelas, dan dosen pengajar Anda.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <svg className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="space-y-3">
        {/* Day Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {daysList.map((day) => {
            const isToday = day.key === todayEnum;
            const isSelected = selectedDay === day.key;
            const count = day.key === 'ALL' 
              ? schedules.length 
              : schedules.filter((s) => s.day?.toUpperCase() === day.key).length;

            return (
              <button
                key={day.key}
                onClick={() => setSelectedDay(day.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25 ring-2 ring-blue-600/20'
                    : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{day.label}</span>
                {isToday && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-extrabold ${isSelected ? 'bg-white text-blue-700' : 'bg-blue-100 text-blue-700'}`}>
                    Hari Ini
                  </span>
                )}
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                    isSelected ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Filter */}
        <div className="relative">
          <input
            type="text"
            placeholder="Cari nama mata kuliah, kode, dosen, atau ruangan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition shadow-2xs"
          />
          <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Schedules Cards List */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-slate-500">Memuat data jadwal perkuliahan...</p>
        </div>
      ) : filteredSchedules.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-white border border-dashed border-slate-200 p-8 space-y-3">
          <span className="text-4xl block">📚</span>
          <h3 className="text-sm font-bold text-slate-800">Tidak Ada Jadwal Kuliah</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {selectedDay !== 'ALL'
              ? `Tidak ada mata kuliah yang terjadwal untuk hari ${getDayIndo(selectedDay)}.`
              : 'Belum ada data jadwal perkuliahan yang tercatat di database.'}
          </p>
          {selectedDay !== 'ALL' && (
            <button
              onClick={() => setSelectedDay('ALL')}
              className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition cursor-pointer"
            >
              Lihat Semua Hari
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSchedules.map((sch) => {
            const isToday = sch.day?.toUpperCase() === todayEnum;

            return (
              <div
                key={sch.id}
                className={`p-5 rounded-3xl border transition flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md ${
                  isToday
                    ? 'bg-gradient-to-b from-blue-50/60 to-white border-blue-300 ring-1 ring-blue-400/20'
                    : 'bg-white border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-xl bg-blue-100/70 text-blue-700 font-mono text-[10px] font-extrabold tracking-wide">
                      {sch.course?.code || 'MATKUL'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isToday && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-300 flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          Hari Ini
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {getDayIndo(sch.day)}
                      </span>
                    </div>
                  </div>

                  {/* Course Name */}
                  <h3 className="text-base font-black text-slate-900 leading-snug">
                    {sch.course?.name || 'Mata Kuliah Poltekkes'}
                  </h3>

                  {/* Lecturer */}
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                    <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="truncate">Dosen: <strong className="text-slate-800 font-semibold">{sch.lecturer || 'Dosen Pengampu'}</strong></span>
                  </div>
                </div>

                {/* Details Bottom Bar */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{sch.startTime} - {sch.endTime} WIB</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      <span>Ruang {sch.room}</span>
                    </div>
                  </div>

                  <span className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                    {sch.course?.sks || 2} SKS
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
