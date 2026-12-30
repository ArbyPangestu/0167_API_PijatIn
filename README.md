# 0167_API_PijatIn

REST API untuk aplikasi **PijatIn**, aplikasi Android pemesanan layanan pijat panggilan ke rumah (home service). Backend ini melayani aplikasi mobile pada repositori [0167_PijatIn](https://github.com/ArbyPangestu/0167_PijatIn).

- Nama: Arby Pangestu
- NIM: 20240140167
- Mata kuliah: Pengembangan Aplikasi Mobile 2026

## 1. Teknologi
- Node.js dan Express.js
- MySQL 8 (Laragon) dengan paket mysql2 (prepared statement dan transaksi)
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

### Minggu 1 (19 Desember 2026)
- **Inisialisasi dan Setup Proyek** (`7ebddd9`, `c0b490b`): package.json dengan paket express, mysql2, jsonwebtoken, bcrypt, dan dotenv, file .gitignore, serta contoh konfigurasi `.env.example`.
- **Skema Basis Data** (`2d8a78d`, `4795f4a`): skrip `pijatin.sql` berisi tabel users, services, therapists, schedules, bookings, dan refresh_tokens, serta seed akun Admin pertama.
- **Server dan Koneksi Database** (`5921585`, `00e5f3f`): pool koneksi mysql2, server Express, endpoint `/health`, dan router `/api/v1`.
- **Pondasi Error dan Validasi** (`eaaf396`, `f60bf86`, `6be57ac`): class ErrorAplikasi, konstanta peran, aturan validasi umum (email, password, nama, nomor WhatsApp, alamat, dan tautan Google Maps), serta penanganan error terpusat.
- **Sistem Autentikasi** (`fbdd195`, `ee570b8`, `4b1412d`, `8011b17`): register Pelanggan, login dengan access token JWT dan refresh token (disimpan sebagai hash SHA-256), pembaruan token, profil akun, logout, serta middleware verifikasi token (401) dan peran (403).
- **Konstanta dan Validasi Lanjutan** (`944481a`, `a574db3`): konstanta gender, status terapis, status jadwal, status pesanan, dan jam sesi, serta validasi angka bulat, tanggal, pilihan, kata kunci pencarian, dan id.
- **Kelola Layanan** (`1cc6f65`, `17d8408`, `ed36dc9`): CRUDS layanan dengan nama unik, pencarian berdasarkan nama, tarif terkunci selama ada pesanan aktif, dan penolakan hapus layanan yang pernah dipesan. Tambah, ubah, dan hapus hanya untuk Admin.
- **Kelola Terapis** (`ff7965c`, `2725d82`, `ffd8b33`): CRUDS terapis khusus Admin dengan status awal aktif, pencarian nama, filter gender dan status, serta penolakan hapus terapis yang sudah memiliki jadwal.
- **Kelola Jadwal** (`7489e89`, `7c02223`, `8b874a7`): CRUDS jadwal oleh Admin dengan jam sesi 08.00 sampai 18.00, penolakan waktu yang sudah lewat, jadwal bentrok, dan terapis nonaktif, serta daftar jadwal tersedia untuk Pelanggan dengan filter tanggal dan gender.

### Minggu 2 (30 Desember 2026)
- **Perapian Repositori** (`6830efb`): folder pengaturan editor `.idea` dikecualikan dari repositori.
- **Pemesanan Layanan** (`753b083`, `e6f5aad`, `c5358bd`): pembuatan pesanan dalam satu transaksi (jadwal dikunci lalu berubah menjadi dipesan, data diri disimpan ke profil), riwayat dan detail pesanan milik sendiri, ubah alamat dan pembatalan saat menunggu, perubahan status oleh Admin sesuai urutan, jadwal kembali tersedia saat dibatalkan, serta hapus pesanan yang sudah dibatalkan.
- **Kelola Pengguna dan Profil** (`48a5c0a`, `c29522e`, `5026ab0`): CRUDS akun oleh Admin (email dan peran tidak dapat diubah, tidak dapat menghapus akun sendiri atau akun yang memiliki pesanan), serta lihat dan ubah profil Pelanggan dengan validasi yang sama seperti form pemesanan.

## 5. Status Fitur
| Fitur | Status |
|---|---|
| Setup proyek dan basis data | Selesai |
| Autentikasi (register, login, refresh token, profil, logout) | Selesai |
| Kelola Layanan | Selesai |
| Kelola Terapis | Selesai |
| Kelola Jadwal | Selesai |
| Pemesanan Layanan | Selesai |
| Kelola Pengguna dan Profil | Selesai |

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
| GET | `/api/v1/layanan?cari=` | Login | Daftar dan pencarian layanan |
| GET | `/api/v1/layanan/:id` | Login | Detail layanan |
| POST | `/api/v1/layanan` | Admin | Tambah layanan |
| PUT | `/api/v1/layanan/:id` | Admin | Ubah layanan |
| DELETE | `/api/v1/layanan/:id` | Admin | Hapus layanan |
| GET | `/api/v1/terapis?cari=&gender=&status=` | Admin | Daftar, pencarian, dan filter terapis |
| GET | `/api/v1/terapis/:id` | Admin | Detail terapis |
| POST | `/api/v1/terapis` | Admin | Tambah terapis (status awal aktif) |
| PUT | `/api/v1/terapis/:id` | Admin | Ubah nama, gender, dan status terapis |
| DELETE | `/api/v1/terapis/:id` | Admin | Hapus terapis yang belum memiliki jadwal |
| GET | `/api/v1/jadwal?tanggal=&gender=&status=` | Admin | Seluruh jadwal, urut tanggal dan jam |
| GET | `/api/v1/jadwal/tersedia?tanggal=&gender=` | Pelanggan | Jadwal tersedia yang belum lewat dari terapis aktif |
| GET | `/api/v1/jadwal/:id` | Admin | Detail jadwal |
| POST | `/api/v1/jadwal` | Admin | Tambah jadwal (terapis, tanggal, jam) |
| PUT | `/api/v1/jadwal/:id` | Admin | Ubah jadwal yang tersedia dan belum pernah dipesan |
| DELETE | `/api/v1/jadwal/:id` | Admin | Hapus jadwal yang tersedia dan belum pernah dipesan |
| GET | `/api/v1/pesanan/saya?cari=&status=` | Pelanggan | Riwayat pesanan sendiri |
| GET | `/api/v1/pesanan?cari=&tanggal=&status=` | Admin | Seluruh pesanan |
| GET | `/api/v1/pesanan/:id` | Login | Detail pesanan (Pelanggan hanya miliknya) |
| POST | `/api/v1/pesanan` | Pelanggan | Buat pesanan (layanan, jadwal, data diri) |
| PUT | `/api/v1/pesanan/:id` | Pelanggan | Ubah alamat dan tautan Google Maps saat menunggu |
| PATCH | `/api/v1/pesanan/:id/batal` | Pelanggan | Batalkan pesanan menunggu |
| PATCH | `/api/v1/pesanan/:id/status` | Admin | Ubah status pesanan sesuai urutan |
| DELETE | `/api/v1/pesanan/:id` | Admin | Hapus pesanan yang dibatalkan |
| GET | `/api/v1/pengguna?cari=&role=` | Admin | Daftar, pencarian, dan filter pengguna |
| GET | `/api/v1/pengguna/:id` | Admin | Detail pengguna |
| POST | `/api/v1/pengguna` | Admin | Tambah akun (email, password, peran, nama) |
| PUT | `/api/v1/pengguna/:id` | Admin | Ubah nama, nomor WhatsApp, alamat, tautan Google Maps |
| DELETE | `/api/v1/pengguna/:id` | Admin | Hapus akun |
| GET | `/api/v1/profil` | Pelanggan | Lihat profil sendiri |
| PUT | `/api/v1/profil` | Pelanggan | Ubah profil sendiri |
