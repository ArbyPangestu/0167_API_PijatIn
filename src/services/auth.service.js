const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const ErrorAplikasi = require('../utils/ErrorAplikasi');
const { PERAN } = require('../utils/konstanta');

const PESAN_LOGIN_GAGAL = 'Email atau password salah';
const PESAN_SESI_BERAKHIR = 'Sesi berakhir, silakan login kembali';
const KOLOM_PENGGUNA = 'id, email, role, nama, no_whatsapp, alamat, link_maps';

// Mengubah refresh token menjadi hash SHA-256 sebelum disimpan
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Membuat access token JWT berisi id dan peran
const buatAccessToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

class AuthService {
  // Mendaftarkan akun baru, peran selalu pelanggan
  static async register({ email, password }) {
    const [ada] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (ada.length > 0) throw new ErrorAplikasi(409, 'Email sudah terdaftar');

    const hash = await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS));
    try {
      const [hasil] = await pool.execute(
        'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
        [email, hash, PERAN.PELANGGAN]
      );
      return { id: hasil.insertId, email, role: PERAN.PELANGGAN };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw new ErrorAplikasi(409, 'Email sudah terdaftar');
      throw error;
    }
  }

  // Memeriksa email dan password, lalu memberi access token dan refresh token
  static async login({ email, password }) {
    const [baris] = await pool.execute(`SELECT ${KOLOM_PENGGUNA}, password FROM users WHERE email = ?`, [email]);
    const pengguna = baris[0];
    if (!pengguna) throw new ErrorAplikasi(401, PESAN_LOGIN_GAGAL);

    const cocok = await bcrypt.compare(password, pengguna.password);
    if (!cocok) throw new ErrorAplikasi(401, PESAN_LOGIN_GAGAL);

    const refreshToken = crypto.randomBytes(32).toString('hex');
    await pool.execute('DELETE FROM refresh_tokens WHERE user_id = ? AND expires_at <= NOW()', [pengguna.id]);
    await pool.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
      [pengguna.id, hashToken(refreshToken), Number(process.env.REFRESH_TOKEN_DAYS)]
    );

    delete pengguna.password;
    return {
      access_token: buatAccessToken(pengguna.id, pengguna.role),
      refresh_token: refreshToken,
      pengguna
    };
  }

  // Memberi access token baru jika refresh token masih berlaku
  static async refresh(refreshToken) {
    const [baris] = await pool.execute(
      `SELECT u.id, u.role FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token = ? AND rt.expires_at > NOW()`,
      [hashToken(refreshToken)]
    );
    const pengguna = baris[0];
    if (!pengguna) throw new ErrorAplikasi(401, PESAN_SESI_BERAKHIR);

    return { access_token: buatAccessToken(pengguna.id, pengguna.role) };
  }

  // Mengambil data akun pemilik token
  static async profil(id) {
    const [baris] = await pool.execute(`SELECT ${KOLOM_PENGGUNA} FROM users WHERE id = ?`, [id]);
    if (!baris[0]) throw new ErrorAplikasi(401, PESAN_SESI_BERAKHIR);
    return baris[0];
  }

  // Menghapus refresh token milik pengguna saat logout
  static async logout(id, refreshToken) {
    await pool.execute('DELETE FROM refresh_tokens WHERE user_id = ? AND token = ?', [id, hashToken(refreshToken)]);
  }
}

module.exports = AuthService;