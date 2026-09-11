// src/app/data/data.ts

export interface MahasiswaType {
  id: number;
  nrm: string;         
  nama: string;
  email: string; // 🌟 Digunakan untuk login
  prodi: string;
  password: string;
  status: 'REGISTERED' | 'SUBMITTED'; 
}

export const DUMMY_MAHASISWA: MahasiswaType[] = [
  {
    id: 1,
    nrm: "202601001",
    nama: "Budi Setiawan",
    email: "budi.setiawan@student.com",
    prodi: "D3 Keperawatan",
    password: "password123",
    status: "REGISTERED"
  },
  {
    id: 2,
    nrm: "202601002",
    nama: "Abebeyeh",
    email: "abebeyeh@gmail.com", // 🌟 Email login Farizal
    prodi: "D3 Farmasi",
    password: "password123",
    status: "SUBMITTED"
  }
];

export const DUMMY_PEGAWAI = [
  {
    id: 1,
    email: "bambang@poltekkeswhn.ac.id",
    nama: "Dr. Bambang Utomo",
    jabatan: "Dosen Keperawatan",
    password: "adminpegawai1"
  }
];
