// Nilai ENUM yang harus sama dengan basis data
const PERAN = {
  ADMIN: 'admin',
  PELANGGAN: 'pelanggan'
};

const GENDER = {
  LAKI_LAKI: 'L',
  PEREMPUAN: 'P'
};

const STATUS_TERAPIS = {
  AKTIF: 'aktif',
  NONAKTIF: 'nonaktif'
};

const STATUS_JADWAL = {
  TERSEDIA: 'tersedia',
  DIPESAN: 'dipesan'
};

const STATUS_PESANAN = {
  MENUNGGU: 'menunggu',
  DIKONFIRMASI: 'dikonfirmasi',
  SELESAI: 'selesai',
  DIBATALKAN: 'dibatalkan'
};

// Pesanan aktif: menunggu atau dikonfirmasi
const STATUS_PESANAN_AKTIF = [STATUS_PESANAN.MENUNGGU, STATUS_PESANAN.DIKONFIRMASI];

// Pilihan jam sesi jadwal (kelipatan 2 jam)
const JAM_SESI = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];

module.exports = {
  PERAN,
  GENDER,
  STATUS_TERAPIS,
  STATUS_JADWAL,
  STATUS_PESANAN,
  STATUS_PESANAN_AKTIF,
  JAM_SESI
};