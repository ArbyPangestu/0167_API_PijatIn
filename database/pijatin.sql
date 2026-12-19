-- Skema basis data PijatIn (MySQL 8, InnoDB)
CREATE DATABASE IF NOT EXISTS pijatin
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pijatin;

-- Akun Admin dan Pelanggan
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'pelanggan') NOT NULL DEFAULT 'pelanggan',
  nama VARCHAR(100) NULL,
  no_whatsapp VARCHAR(15) NULL,
  alamat TEXT NULL,
  link_maps VARCHAR(255) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE = InnoDB;

-- Paket layanan pijat
CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_layanan VARCHAR(100) NOT NULL,
  deskripsi TEXT NOT NULL,
  durasi_menit SMALLINT UNSIGNED NOT NULL,
  tarif INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_services_nama (nama_layanan)
) ENGINE = InnoDB;

-- Data terapis (tidak memiliki akun)
CREATE TABLE IF NOT EXISTS therapists (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  gender ENUM('L', 'P') NOT NULL,
  status ENUM('aktif', 'nonaktif') NOT NULL DEFAULT 'aktif',
  PRIMARY KEY (id)
) ENGINE = InnoDB;

-- Jadwal sesi terapis
CREATE TABLE IF NOT EXISTS schedules (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  therapist_id INT UNSIGNED NOT NULL,
  tanggal DATE NOT NULL,
  jam TIME NOT NULL,
  status ENUM('tersedia', 'dipesan') NOT NULL DEFAULT 'tersedia',
  PRIMARY KEY (id),
  UNIQUE KEY uq_schedules_terapis_waktu (therapist_id, tanggal, jam),
  CONSTRAINT fk_schedules_therapist FOREIGN KEY (therapist_id)
    REFERENCES therapists (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- Pesanan layanan
CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  service_id INT UNSIGNED NOT NULL,
  schedule_id INT UNSIGNED NOT NULL,
  alamat TEXT NOT NULL,
  link_maps VARCHAR(255) NULL,
  status ENUM('menunggu', 'dikonfirmasi', 'selesai', 'dibatalkan') NOT NULL DEFAULT 'menunggu',
  PRIMARY KEY (id),
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_service FOREIGN KEY (service_id)
    REFERENCES services (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_schedule FOREIGN KEY (schedule_id)
    REFERENCES schedules (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- Tabel teknis refresh token (hash SHA-256), ikut terhapus bersama pengguna
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  token CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_refresh_tokens_token (token),
  CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;