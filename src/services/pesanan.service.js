const pool = require('../config/database');
const ErrorAplikasi = require('../utils/ErrorAplikasi');
const { polaCari } = require('../validations/aturan');
const { PERAN, STATUS_TERAPIS, STATUS_JADWAL, STATUS_PESANAN } = require('../utils/konstanta');

const KOLOM = `b.id, b.user_id, b.service_id, b.schedule_id, b.alamat, b.link_maps, b.status,
  sv.nama_layanan, sv.durasi_menit, sv.tarif,
  t.nama AS nama_terapis, t.gender,
  DATE_FORMAT(j.tanggal, '%Y-%m-%d') AS tanggal, TIME_FORMAT(j.jam, '%H:%i') AS jam,
  u.nama AS nama_pelanggan, u.no_whatsapp, u.email`;
const DARI = `FROM bookings b
  JOIN services sv ON sv.id = b.service_id
  JOIN schedules j ON j.id = b.schedule_id
  JOIN therapists t ON t.id = j.therapist_id
  JOIN users u ON u.id = b.user_id`;
const URUTAN = 'ORDER BY b.id DESC';

const PESAN_TIDAK_ADA = 'Pesanan tidak ditemukan';

// Perubahan status yang diizinkan untuk Admin
const TRANSISI_STATUS = {
  [STATUS_PESANAN.MENUNGGU]: [STATUS_PESANAN.DIKONFIRMASI, STATUS_PESANAN.DIBATALKAN],
  [STATUS_PESANAN.DIKONFIRMASI]: [STATUS_PESANAN.SELESAI, STATUS_PESANAN.DIBATALKAN]
};

// Menyusun klausa WHERE dari daftar syarat
const susunWhere = (syarat) => (syarat.length ? `WHERE ${syarat.join(' AND ')}` : '');

// Menjalankan beberapa query dalam satu transaksi basis data
const transaksi = async (kerja) => {
  const koneksi = await pool.getConnection();
  try {
    await koneksi.beginTransaction();
    const hasil = await kerja(koneksi);
    await koneksi.commit();
    return hasil;
  } catch (error) {
    await koneksi.rollback();
    throw error;
  } finally {
    koneksi.release();
  }
};

// Mengambil pesanan dan mengunci barisnya selama transaksi
const kunciPesanan = async (koneksi, id) => {
  const [baris] = await koneksi.execute(
    'SELECT id, user_id, schedule_id, status FROM bookings WHERE id = ? FOR UPDATE',
    [id]
  );
  if (!baris[0]) throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
  return baris[0];
};

class PesananService {
  // Seluruh pesanan untuk Admin, dicari nama Pelanggan dan tanggal jadwal, disaring status
  static async getAll({ cari, tanggal, status }) {
    const syarat = [];
    const nilai = [];

    if (cari) {
      syarat.push('u.nama LIKE ?');
      nilai.push(polaCari(cari));
    }
    if (tanggal) {
      syarat.push('j.tanggal = ?');
      nilai.push(tanggal);
    }
    if (status) {
      syarat.push('b.status = ?');
      nilai.push(status);
    }

    const [baris] = await pool.execute(`SELECT ${KOLOM} ${DARI} ${susunWhere(syarat)} ${URUTAN}`, nilai);
    return baris;
  }

  // Riwayat pesanan milik Pelanggan, dicari nama layanan dan disaring status
  static async getMilik(userId, { cari, status }) {
    const syarat = ['b.user_id = ?'];
    const nilai = [userId];

    if (cari) {
      syarat.push('sv.nama_layanan LIKE ?');
      nilai.push(polaCari(cari));
    }
    if (status) {
      syarat.push('b.status = ?');
      nilai.push(status);
    }

    const [baris] = await pool.execute(`SELECT ${KOLOM} ${DARI} ${susunWhere(syarat)} ${URUTAN}`, nilai);
    return baris;
  }

  // Detail pesanan, Pelanggan hanya boleh melihat pesanannya sendiri
  static async getById(id, pengguna) {
    const [baris] = await pool.execute(`SELECT ${KOLOM} ${DARI} WHERE b.id = ?`, [id]);
    const pesanan = baris[0];
    if (!pesanan) throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
    if (pengguna.role === PERAN.PELANGGAN && pesanan.user_id !== pengguna.id) {
      throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
    }
    return pesanan;
  }

  // Membuat pesanan, mengubah jadwal menjadi dipesan, dan menyimpan data diri ke profil
  static async create(userId, data) {
    const idPesanan = await transaksi(async (koneksi) => {
      const [layanan] = await koneksi.execute('SELECT id FROM services WHERE id = ?', [data.service_id]);
      if (!layanan[0]) throw new ErrorAplikasi(404, 'Layanan tidak ditemukan');

      const [jadwal] = await koneksi.execute(
        `SELECT j.status, t.status AS status_terapis, TIMESTAMP(j.tanggal, j.jam) > NOW() AS akan_datang
         FROM schedules j JOIN therapists t ON t.id = j.therapist_id
         WHERE j.id = ? FOR UPDATE`,
        [data.schedule_id]
      );
      if (!jadwal[0]) throw new ErrorAplikasi(404, 'Jadwal tidak ditemukan');

      // Jadwal yang sudah tidak tersedia (dipesan, lewat, atau terapis nonaktif) ditolak
      const tersedia =
        jadwal[0].status === STATUS_JADWAL.TERSEDIA &&
        jadwal[0].status_terapis === STATUS_TERAPIS.AKTIF &&
        jadwal[0].akan_datang;
      if (!tersedia) throw new ErrorAplikasi(409, 'Jadwal sudah dipesan, silakan pilih jadwal lain');

      await koneksi.execute('UPDATE schedules SET status = ? WHERE id = ?', [STATUS_JADWAL.DIPESAN, data.schedule_id]);
      const [hasil] = await koneksi.execute(
        'INSERT INTO bookings (user_id, service_id, schedule_id, alamat, link_maps, status) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, data.service_id, data.schedule_id, data.alamat, data.link_maps, STATUS_PESANAN.MENUNGGU]
      );
      await koneksi.execute(
        'UPDATE users SET nama = ?, no_whatsapp = ?, alamat = ?, link_maps = ? WHERE id = ?',
        [data.nama, data.no_whatsapp, data.alamat, data.link_maps, userId]
      );
      return hasil.insertId;
    });

    return this.getById(idPesanan, { id: userId, role: PERAN.PELANGGAN });
  }

  // Pelanggan mengubah alamat dan tautan Google Maps pada pesanan menunggu
  static async updateAlamat(id, userId, data) {
    const pengguna = { id: userId, role: PERAN.PELANGGAN };
    const pesanan = await this.getById(id, pengguna);
    if (pesanan.status !== STATUS_PESANAN.MENUNGGU) {
      throw new ErrorAplikasi(409, 'Alamat hanya dapat diubah saat pesanan berstatus menunggu');
    }

    await pool.execute(
      'UPDATE bookings SET alamat = ?, link_maps = ? WHERE id = ?',
      [data.alamat, data.link_maps, id]
    );
    return this.getById(id, pengguna);
  }

  // Pelanggan membatalkan pesanan menunggu, jadwal kembali tersedia
  static async batal(id, userId) {
    await transaksi(async (koneksi) => {
      const pesanan = await kunciPesanan(koneksi, id);
      if (pesanan.user_id !== userId) throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
      if (pesanan.status !== STATUS_PESANAN.MENUNGGU) {
        throw new ErrorAplikasi(409, 'Pesanan hanya dapat dibatalkan saat berstatus menunggu, silakan hubungi Admin');
      }

      await koneksi.execute('UPDATE bookings SET status = ? WHERE id = ?', [STATUS_PESANAN.DIBATALKAN, id]);
      await koneksi.execute('UPDATE schedules SET status = ? WHERE id = ?', [STATUS_JADWAL.TERSEDIA, pesanan.schedule_id]);
    });

    return this.getById(id, { id: userId, role: PERAN.PELANGGAN });
  }

  // Admin mengubah status sesuai urutan, jadwal kembali tersedia jika dibatalkan
  static async updateStatus(id, statusBaru) {
    await transaksi(async (koneksi) => {
      const pesanan = await kunciPesanan(koneksi, id);
      const izin = TRANSISI_STATUS[pesanan.status] || [];
      if (!izin.includes(statusBaru)) {
        throw new ErrorAplikasi(409, `Status pesanan tidak dapat diubah dari ${pesanan.status} menjadi ${statusBaru}`);
      }

      await koneksi.execute('UPDATE bookings SET status = ? WHERE id = ?', [statusBaru, id]);
      if (statusBaru === STATUS_PESANAN.DIBATALKAN) {
        await koneksi.execute('UPDATE schedules SET status = ? WHERE id = ?', [STATUS_JADWAL.TERSEDIA, pesanan.schedule_id]);
      }
    });

    return this.getById(id, { role: PERAN.ADMIN });
  }

  // Admin menghapus pesanan yang sudah dibatalkan
  static async delete(id) {
    const pesanan = await this.getById(id, { role: PERAN.ADMIN });
    if (pesanan.status !== STATUS_PESANAN.DIBATALKAN) {
      throw new ErrorAplikasi(409, 'Pesanan hanya dapat dihapus jika berstatus dibatalkan');
    }

    await pool.execute('DELETE FROM bookings WHERE id = ?', [id]);
  }
}

module.exports = PesananService;