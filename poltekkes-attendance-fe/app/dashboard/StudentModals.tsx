'use client';

import React from 'react';
import { Student } from '../../type';

interface StudentModalsProps {
  showAdd: boolean;
  onCloseAdd: () => void;
  onCreateStudent: (e: React.FormEvent) => void;
  newStudent: any;
  setNewStudent: React.Dispatch<React.SetStateAction<any>>;
  showEdit: Student | null;
  onCloseEdit: () => void;
  onUpdateStatus: (studentId: string, status: any, nim?: string) => void;
}

export default function StudentModals({
  showAdd,
  onCloseAdd,
  onCreateStudent,
  newStudent,
  setNewStudent,
  showEdit,
  onCloseEdit,
  onUpdateStatus,
}: StudentModalsProps) {
  return (
    <>
      {/* MODAL: TAMBAH MAHASISWA */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-base border-b pb-2">Tambah Mahasiswa Baru</h3>
            <form onSubmit={onCreateStudent} className="space-y-3 text-xs">
              <div>
                <label className="font-bold">Nama Lengkap</label>
                <input required type="text" value={newStudent.fullName} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, fullName: e.target.value})} />
              </div>
              <div>
                <label className="font-bold">Email</label>
                <input required type="email" value={newStudent.email} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} />
              </div>
              <div>
                <label className="font-bold">Password</label>
                <input required type="password" value={newStudent.password} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, password: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold">No Telepon</label>
                  <input required type="text" value={newStudent.phoneNumber} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, phoneNumber: e.target.value})} />
                </div>
                <div>
                  <label className="font-bold">Tempat Lahir</label>
                  <input required type="text" value={newStudent.birthPlace} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, birthPlace: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="font-bold">Tanggal Lahir</label>
                <input required type="date" value={newStudent.birthDate} className="w-full border rounded p-2 mt-1" onChange={(e) => setNewStudent({...newStudent, birthDate: e.target.value})} />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={onCloseAdd} className="px-3 py-1.5 border rounded">Batal</button>
                <button type="submit" className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEdit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="border-b pb-2 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-base text-gray-900">Confirm / Edit Status Mahasiswa</h3>
                <p className="text-xs text-gray-500">{showEdit.fullName} ({showEdit.nrm})</p>
              </div>
              <button onClick={onCloseEdit} className="text-gray-400 hover:text-gray-600 font-bold">✕</button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const status = (form.elements.namedItem('status') as HTMLSelectElement).value;
                const nim = (form.elements.namedItem('nim') as HTMLInputElement).value;
                onUpdateStatus(showEdit.id, status, nim);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="font-bold block mb-1">Status PMB / Verifikasi</label>
                <select name="status" defaultValue={showEdit.status || 'SUBMITTED'} className="w-full border rounded-lg p-2 bg-white text-xs font-semibold focus:outline-none">
                  <option value="SUBMITTED">SUBMITTED (Pendaftaran Masuk)</option>
                  <option value="VERIFIED">VERIFIED (Berkas Diverifikasi)</option>
                  <option value="TEST_PASSED">TEST_PASSED (Lulus Tes PMB)</option>
                  <option value="REGISTERED">REGISTERED (Resmi Mahasiswa / Diterima)</option>
                  <option value="REJECTED">REJECTED (Ditolak)</option>
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Nomor Induk Mahasiswa (NIM)</label>
                <input name="nim" type="text" defaultValue={showEdit.nim || ''} placeholder="Contoh: 202611001" className="w-full border rounded-lg p-2 text-xs focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onCloseEdit} className="px-4 py-2 border rounded-lg font-bold text-gray-600 hover:bg-gray-50">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow">Simpan Perubahan Status</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
