const pool = require('../config/database');
const ErrorAplikasi = require('../utils/ErrorAplikasi');
const { polaCari } = require('../validations/aturan');
const { STATUS_TERAPIS } = require('../utils/konstanta');

const KOLOM = 'id, nama, gender, status';
const PESAN_TIDAK_ADA = 'Terapis tidak ditemukan';
const PESAN_PUNYA_JADWAL = 'Terapis tidak dapat dihapus karena sudah memiliki jadwal, ubah status terapis menjadi nonaktif';

class TerapisService {
  // Daftar terapis, bisa dicari berdasarkan nama dan disaring gender serta status
  static async getAll({ cari, gender, status }) {
    const syarat = ['nama LIKE ?'];
    const nilai = [polaCari(cari)];

    if (gender) {
      syarat.push('gender = ?');
      nilai.push(gender);
    }
    if (status) {
      syarat.push('status = ?');
      nilai.push(status);
    }

    const [baris] = await pool.execute(
      `SELECT ${KOLOM} FROM therapists WHERE ${syarat.join(' AND ')} ORDER BY nama ASC`,
      nilai
    );
    return baris;
  }

  // Detail satu terapis
  static async getById(id) {
    const [baris] = await pool.execute(`SELECT ${KOLOM} FROM therapists WHERE id = ?`, [id]);
    if (!baris[0]) throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
    return baris[0];
  }

  // Menambah terapis baru dengan status awal aktif
  static async create(data) {
    const status = STATUS_TERAPIS.AKTIF;
    const [hasil] = await pool.execute(
      'INSERT INTO therapists (nama, gender, status) VALUES (?, ?, ?)',
      [data.nama, data.gender, status]
    );
    return { id: hasil.insertId, ...data, status };
  }

  // Mengubah nama, gender, dan status terapis
  static async update(id, data) {
    await this.getById(id);

    await pool.execute(
      'UPDATE therapists SET nama = ?, gender = ?, status = ? WHERE id = ?',
      [data.nama, data.gender, data.status, id]
    );
    return { id: Number(id), ...data };
  }

  // Menghapus terapis yang belum memiliki jadwal
  static async delete(id) {
    await this.getById(id);

    const [jadwal] = await pool.execute('SELECT COUNT(*) AS jumlah FROM schedules WHERE therapist_id = ?', [id]);
    if (jadwal[0].jumlah > 0) throw new ErrorAplikasi(409, PESAN_PUNYA_JADWAL);

    try {
      await pool.execute('DELETE FROM therapists WHERE id = ?', [id]);
    } catch (error) {
      // Cadangan jika jadwal dibuat bersamaan (foreign key ON DELETE RESTRICT)
      if (error.code === 'ER_ROW_IS_REFERENCED_2') throw new ErrorAplikasi(409, PESAN_PUNYA_JADWAL);
      throw error;
    }
  }
}

module.exports = TerapisService;