const pool = require('../config/database');
const ErrorAplikasi = require('../utils/ErrorAplikasi');
const { polaCari } = require('../validations/aturan');
const { STATUS_PESANAN_AKTIF } = require('../utils/konstanta');

const KOLOM = 'id, nama_layanan, deskripsi, durasi_menit, tarif';
const PESAN_TIDAK_ADA = 'Layanan tidak ditemukan';
const PESAN_NAMA_DIPAKAI = 'Nama layanan sudah dipakai';

class LayananService {
  // Daftar layanan, bisa dicari berdasarkan nama layanan
  static async getAll(cari) {
    const [baris] = await pool.execute(
      `SELECT ${KOLOM} FROM services WHERE nama_layanan LIKE ? ORDER BY nama_layanan ASC`,
      [polaCari(cari)]
    );
    return baris;
  }

  // Detail satu layanan
  static async getById(id) {
    const [baris] = await pool.execute(`SELECT ${KOLOM} FROM services WHERE id = ?`, [id]);
    if (!baris[0]) throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
    return baris[0];
  }

  // Menambah layanan baru
  static async create(data) {
    try {
      const [hasil] = await pool.execute(
        'INSERT INTO services (nama_layanan, deskripsi, durasi_menit, tarif) VALUES (?, ?, ?, ?)',
        [data.nama_layanan, data.deskripsi, data.durasi_menit, data.tarif]
      );
      return { id: hasil.insertId, ...data };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw new ErrorAplikasi(409, PESAN_NAMA_DIPAKAI);
      throw error;
    }
  }

  // Mengubah layanan, tarif terkunci selama ada pesanan aktif
  static async update(id, data) {
    const lama = await this.getById(id);

    if (lama.tarif !== data.tarif) {
      const tanda = STATUS_PESANAN_AKTIF.map(() => '?').join(', ');
      const [aktif] = await pool.execute(
        `SELECT COUNT(*) AS jumlah FROM bookings WHERE service_id = ? AND status IN (${tanda})`,
        [id, ...STATUS_PESANAN_AKTIF]
      );
      if (aktif[0].jumlah > 0) {
        throw new ErrorAplikasi(409, 'Tarif tidak dapat diubah karena layanan masih memiliki pesanan menunggu atau dikonfirmasi');
      }
    }

    try {
      await pool.execute(
        'UPDATE services SET nama_layanan = ?, deskripsi = ?, durasi_menit = ?, tarif = ? WHERE id = ?',
        [data.nama_layanan, data.deskripsi, data.durasi_menit, data.tarif, id]
      );
      return { id: Number(id), ...data };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw new ErrorAplikasi(409, PESAN_NAMA_DIPAKAI);
      throw error;
    }
  }

  // Menghapus layanan yang belum pernah dipesan
  static async delete(id) {
    await this.getById(id);

    const [pakai] = await pool.execute('SELECT COUNT(*) AS jumlah FROM bookings WHERE service_id = ?', [id]);
    if (pakai[0].jumlah > 0) throw new ErrorAplikasi(409, 'Layanan tidak dapat dihapus karena sudah pernah dipesan');

    await pool.execute('DELETE FROM services WHERE id = ?', [id]);
  }
}

module.exports = LayananService;