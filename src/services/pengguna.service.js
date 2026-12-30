const bcrypt = require('bcrypt');
const pool = require('../config/database');
const ErrorAplikasi = require('../utils/ErrorAplikasi');
const { polaCari } = require('../validations/aturan');

const KOLOM = 'id, email, role, nama, no_whatsapp, alamat, link_maps';
const PESAN_TIDAK_ADA = 'Pengguna tidak ditemukan';
const PESAN_PUNYA_PESANAN = 'Pengguna tidak dapat dihapus karena masih memiliki pesanan';

class PenggunaService {
  // Daftar pengguna, dicari nama atau email, disaring peran
  static async getAll({ cari, role }) {
    const syarat = [];
    const nilai = [];

    if (cari) {
      syarat.push('(nama LIKE ? OR email LIKE ?)');
      nilai.push(polaCari(cari), polaCari(cari));
    }
    if (role) {
      syarat.push('role = ?');
      nilai.push(role);
    }

    const where = syarat.length ? `WHERE ${syarat.join(' AND ')}` : '';
    const [baris] = await pool.execute(`SELECT ${KOLOM} FROM users ${where} ORDER BY email ASC`, nilai);
    return baris;
  }

  // Detail satu pengguna tanpa password
  static async getById(id) {
    const [baris] = await pool.execute(`SELECT ${KOLOM} FROM users WHERE id = ?`, [id]);
    if (!baris[0]) throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
    return baris[0];
  }

  // Admin menambah akun dengan password ter-hash
  static async create(data) {
    const hash = await bcrypt.hash(data.password, Number(process.env.BCRYPT_ROUNDS));
    let hasil;
    try {
      [hasil] = await pool.execute(
        'INSERT INTO users (email, password, role, nama) VALUES (?, ?, ?, ?)',
        [data.email, hash, data.role, data.nama]
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw new ErrorAplikasi(409, 'Email sudah terdaftar');
      throw error;
    }
    return this.getById(hasil.insertId);
  }

  // Mengubah data diri pengguna, email dan peran tidak ikut diubah
  static async update(id, data) {
    await this.getById(id);

    await pool.execute(
      'UPDATE users SET nama = ?, no_whatsapp = ?, alamat = ?, link_maps = ? WHERE id = ?',
      [data.nama, data.no_whatsapp, data.alamat, data.link_maps, id]
    );
    return this.getById(id);
  }

  // Admin menghapus akun yang bukan miliknya dan belum memiliki pesanan
  static async delete(id, idAdmin) {
    if (Number(id) === idAdmin) throw new ErrorAplikasi(409, 'Anda tidak dapat menghapus akun sendiri');
    await this.getById(id);

    const [pesanan] = await pool.execute('SELECT COUNT(*) AS jumlah FROM bookings WHERE user_id = ?', [id]);
    if (pesanan[0].jumlah > 0) throw new ErrorAplikasi(409, PESAN_PUNYA_PESANAN);

    try {
      await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    } catch (error) {
      // Cadangan jika pesanan dibuat bersamaan (foreign key ON DELETE RESTRICT)
      if (error.code === 'ER_ROW_IS_REFERENCED_2') throw new ErrorAplikasi(409, PESAN_PUNYA_PESANAN);
      throw error;
    }
  }
}

module.exports = PenggunaService;