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
- `src/controllers/` : penerima request dan pengirim respons JSON
- `src/middlewares/` : verifikasi token dan pembatasan peran
- `src/routes/v1/` : daftar endpoint `/api/v1`
- `src/services/` : logika bisnis dan query database
- `src/utils/` : class error dan konstanta
- `src/validations/` : aturan validasi data masukan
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
- **Pondasi Error dan Validasi** (`eaaf396`, `f60bf86`, `6be57ac`): class ErrorAplikasi, konstanta peran, aturan validasi umum (email, password, nama, nomor WhatsApp, alamat, dan tautan Google Maps), serta penanganan error terpusat.
- **Sistem Autentikasi** (`fbdd195`, `ee570b8`, `4b1412d`, `8011b17`): register Pelanggan, login dengan access token JWT dan refresh token (disimpan sebagai hash SHA-256), pembaruan token, profil akun, logout, serta middleware verifikasi token (401) dan peran (403).

## 5. Status Fitur
| Fitur | Status |
|---|---|
| Setup proyek dan basis data | Selesai |
| Autentikasi (register, login, refresh token, profil, logout) | Selesai |
| Kelola Layanan | Belum dikerjakan |
| Kelola Terapis | Belum dikerjakan |
| Kelola Jadwal | Belum dikerjakan |
| Pemesanan Layanan | Belum dikerjakan |
| Kelola Pengguna dan Profil | Belum dikerjakan |

## 6. Daftar Endpoint
Format respons: `{ "success": true/false, "message": "...", "data": ... }`

| Metode | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/health` | Umum | Cek server dan database |
| POST | `/api/v1/auth/register` | Umum | Register Pelanggan (email, password) |
| POST | `/api/v1/auth/login` | Umum | Login, mendapatkan access token dan refresh token |
| POST | `/api/v1/auth/refresh` | Umum | Access token baru dari refresh token |
| GET | `/api/v1/auth/profil` | Login | Data akun yang sedang login |
| POST | `/api/v1/auth/logout` | Login | Menghapus refresh token |