const pool = require('../config/database');
const ErrorAplikasi = require('../utils/ErrorAplikasi');
const { STATUS_TERAPIS, STATUS_JADWAL } = require('../utils/konstanta');

const KOLOM = `s.id, s.therapist_id, t.nama AS nama_terapis, t.gender,
  DATE_FORMAT(s.tanggal, '%Y-%m-%d') AS tanggal, TIME_FORMAT(s.jam, '%H:%i') AS jam, s.status`;
const DARI = 'FROM schedules s JOIN therapists t ON t.id = s.therapist_id';
const URUTAN = 'ORDER BY s.tanggal ASC, s.jam ASC, t.nama ASC';

const PESAN_TIDAK_ADA = 'Jadwal tidak ditemukan';
const PESAN_TERAPIS_TIDAK_ADA = 'Terapis tidak ditemukan';
const PESAN_BENTROK = 'Jadwal terapis pada tanggal dan jam tersebut sudah ada';

// Menyusun klausa WHERE dari daftar syarat
const susunWhere = (syarat) => (syarat.length ? `WHERE ${syarat.join(' AND ')}` : '');

// Mengubah error basis data menjadi pesan yang jelas
const ubahError = (error) => {
  if (error.code === 'ER_DUP_ENTRY') return new ErrorAplikasi(409, PESAN_BENTROK);
  if (error.code === 'ER_NO_REFERENCED_ROW_2') return new ErrorAplikasi(404, PESAN_TERAPIS_TIDAK_ADA);
  return error;
};

class JadwalService {
  // Seluruh jadwal untuk Admin, bisa dicari tanggal dan disaring gender serta status
  static async getAll({ tanggal, gender, status }) {
    const syarat = [];
    const nilai = [];

    if (tanggal) {
      syarat.push('s.tanggal = ?');
      nilai.push(tanggal);
    }
    if (gender) {
      syarat.push('t.gender = ?');
      nilai.push(gender);
    }
    if (status) {
      syarat.push('s.status = ?');
      nilai.push(status);
    }

    const [baris] = await pool.execute(`SELECT ${KOLOM} ${DARI} ${susunWhere(syarat)} ${URUTAN}`, nilai);
    return baris;
  }

  // Jadwal untuk Pelanggan: tersedia, belum lewat, dan milik terapis aktif
  static async getTersedia({ tanggal, gender }) {
    const syarat = ['s.status = ?', 't.status = ?', 'TIMESTAMP(s.tanggal, s.jam) > NOW()'];
    const nilai = [STATUS_JADWAL.TERSEDIA, STATUS_TERAPIS.AKTIF];

    if (tanggal) {
      syarat.push('s.tanggal = ?');
      nilai.push(tanggal);
    }
    if (gender) {
      syarat.push('t.gender = ?');
      nilai.push(gender);
    }

    const [baris] = await pool.execute(`SELECT ${KOLOM} ${DARI} ${susunWhere(syarat)} ${URUTAN}`, nilai);
    return baris;
  }

  // Detail satu jadwal
  static async getById(id) {
    const [baris] = await pool.execute(`SELECT ${KOLOM} ${DARI} WHERE s.id = ?`, [id]);
    if (!baris[0]) throw new ErrorAplikasi(404, PESAN_TIDAK_ADA);
    return baris[0];
  }

  // Memastikan terapis ada dan aktif, serta tanggal dan jam belum lewat
  static async cekDataJadwal(data) {
    const [terapis] = await pool.execute('SELECT status FROM therapists WHERE id = ?', [data.therapist_id]);
    if (!terapis[0]) throw new ErrorAplikasi(404, PESAN_TERAPIS_TIDAK_ADA);
    if (terapis[0].status !== STATUS_TERAPIS.AKTIF) {
      throw new ErrorAplikasi(400, 'Terapis nonaktif tidak dapat dipilih');
    }

    const [waktu] = await pool.execute('SELECT TIMESTAMP(?, ?) > NOW() AS akan_datang', [data.tanggal, data.jam]);
    if (!waktu[0].akan_datang) throw new ErrorAplikasi(400, 'Tanggal dan jam jadwal sudah lewat');
  }

  // Jadwal hanya boleh diubah atau dihapus jika tersedia dan belum pernah dipakai pesanan
  static async cekBelumDipakai(jadwal, aksi) {
    if (jadwal.status !== STATUS_JADWAL.TERSEDIA) {
      throw new ErrorAplikasi(409, `Jadwal tidak dapat ${aksi} karena sudah dipesan`);
    }

    const [pakai] = await pool.execute('SELECT COUNT(*) AS jumlah FROM bookings WHERE schedule_id = ?', [jadwal.id]);
    if (pakai[0].jumlah > 0) {
      throw new ErrorAplikasi(409, `Jadwal tidak dapat ${aksi} karena pernah dipakai pesanan`);
    }
  }

  // Menambah jadwal baru dengan status awal tersedia
  static async create(data) {
    await this.cekDataJadwal(data);

    let hasil;
    try {
      [hasil] = await pool.execute(
        'INSERT INTO schedules (therapist_id, tanggal, jam, status) VALUES (?, ?, ?, ?)',
        [data.therapist_id, data.tanggal, data.jam, STATUS_JADWAL.TERSEDIA]
      );
    } catch (error) {
      throw ubahError(error);
    }
    return this.getById(hasil.insertId);
  }

  // Mengubah terapis, tanggal, dan jam jadwal (status tidak diubah manual)
  static async update(id, data) {
    const lama = await this.getById(id);
    await this.cekBelumDipakai(lama, 'diubah');
    await this.cekDataJadwal(data);

    try {
      await pool.execute(
        'UPDATE schedules SET therapist_id = ?, tanggal = ?, jam = ? WHERE id = ?',
        [data.therapist_id, data.tanggal, data.jam, id]
      );
    } catch (error) {
      throw ubahError(error);
    }
    return this.getById(id);
  }

  // Menghapus jadwal yang tersedia dan belum pernah dipakai pesanan
  static async delete(id) {
    const jadwal = await this.getById(id);
    await this.cekBelumDipakai(jadwal, 'dihapus');

    try {
      await pool.execute('DELETE FROM schedules WHERE id = ?', [id]);
    } catch (error) {
      // Cadangan jika pesanan dibuat bersamaan (foreign key ON DELETE RESTRICT)
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new ErrorAplikasi(409, 'Jadwal tidak dapat dihapus karena pernah dipakai pesanan');
      }
      throw error;
    }
  }
}

module.exports = JadwalService;