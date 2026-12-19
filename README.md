# 0167_API_PijatIn

REST API untuk aplikasi **PijatIn**, aplikasi Android pemesanan layanan pijat panggilan ke rumah (home service). Backend ini melayani aplikasi mobile pada repositori [0167_PijatIn](https://github.com/ArbyPangestu/0167_PijatIn).

- Nama: Arby Pangestu
- NIM: 20240140167
- Mata kuliah: Pengembangan Aplikasi Mobile 2026

## 1. Teknologi
- Node.js dan Express.js
- MySQL 8 (Laragon) dengan paket mysql2 (prepared statement)
- jsonwebtoken untuk access token JWT (15 menit) dan refresh token (7 hari)
- bcrypt untuk hash password dan dotenv untuk konfigurasi

## 2. Struktur Folder
- `database/` : skrip skema (`pijatin.sql`) dan seed Admin (`seed_admin.sql`)
- `src/config/` : koneksi database
- `src/routes/v1/` : daftar endpoint `/api/v1`
- `src/index.js` : server Express

## 3. Cara Menjalankan
1. Jalankan MySQL melalui Laragon.
2. Di HeidiSQL, jalankan `database/pijatin.sql`, lalu `database/seed_admin.sql`.
3. Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET` dengan kunci acak.
4. Jalankan `npm install`.
5. Jalankan `npm run dev` (pengembangan) atau `npm start`.
6. Buka `http://localhost:3000/health` untuk memastikan server dan database berjalan.

Akun Admin awal: `admin@pijatin.com` / `Admin12345`

## 4. Progress Mingguan (Weekly Progress)
Berikut adalah linimasa pengembangan backend PijatIn berdasarkan riwayat git commit:

### Minggu 1 (19 - 20 Desember 2026)
- **Inisialisasi dan Setup Proyek** (`7ebddd9`, `c0b490b`): package.json dengan paket express, mysql2, jsonwebtoken, bcrypt, dan dotenv, file .gitignore, serta contoh konfigurasi `.env.example`.
- **Skema Basis Data** (`2d8a78d`, `4795f4a`): skrip `pijatin.sql` berisi tabel users, services, therapists, schedules, bookings, dan refresh_tokens, serta seed akun Admin pertama.
- **Server dan Koneksi Database** (`5921585`, `00e5f3f`): pool koneksi mysql2, server Express, endpoint `/health`, dan router `/api/v1`.

## 5. Status Fitur
| Fitur | Status |
|---|---|
| Setup proyek dan basis data | Selesai |
| Autentikasi (register, login, refresh token, logout) | Belum dikerjakan |
| Kelola Layanan | Belum dikerjakan |
| Kelola Terapis | Belum dikerjakan |
| Kelola Jadwal | Belum dikerjakan |
| Pemesanan Layanan | Belum dikerjakan |
| Kelola Pengguna dan Profil | Belum dikerjakan |