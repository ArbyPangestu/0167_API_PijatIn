const { POLA, rapikan, tolak, cekTanggal, cekPilihan } = require('./aturan');
const { GENDER, STATUS_JADWAL, JAM_SESI } = require('../utils/konstanta');

const DAFTAR_GENDER = Object.values(GENDER);
const DAFTAR_STATUS = Object.values(STATUS_JADWAL);

// Validasi terapis yang dipilih: wajib dan berupa id bilangan bulat positif
const cekTerapis = (id) => {
  if (id === undefined || id === null || id === '') return 'Terapis wajib dipilih';
  if (!POLA.ID.test(String(id))) return 'Terapis tidak valid';
  return null;
};

// Validasi data jadwal untuk tambah dan ubah: terapis, tanggal, dan jam sesi
exports.simpan = (req, res, next) => {
  const body = req.body || {};
  const data = {
    therapist_id: body.therapist_id,
    tanggal: rapikan(body.tanggal),
    jam: rapikan(body.jam)
  };

  const pesan =
    cekTerapis(data.therapist_id) ||
    cekTanggal(data.tanggal) ||
    cekPilihan(data.jam, JAM_SESI, 'Jam');
  if (pesan) return tolak(res, pesan);

  req.body = { ...data, therapist_id: Number(data.therapist_id) };
  next();
};

// Validasi pencarian jadwal Admin: tanggal, gender, dan status (semua opsional)
exports.cariAdmin = (req, res, next) => {
  const tanggal = rapikan(req.query.tanggal);
  const gender = req.query.gender || '';
  const status = req.query.status || '';

  const pesan =
    (tanggal && cekTanggal(tanggal)) ||
    (gender && cekPilihan(gender, DAFTAR_GENDER, 'Gender')) ||
    (status && cekPilihan(status, DAFTAR_STATUS, 'Status'));
  if (pesan) return tolak(res, pesan);

  req.filter = { tanggal, gender, status };
  next();
};

// Validasi pencarian jadwal tersedia Pelanggan: tanggal dan gender (opsional)
exports.cariTersedia = (req, res, next) => {
  const tanggal = rapikan(req.query.tanggal);
  const gender = req.query.gender || '';

  const pesan =
    (tanggal && cekTanggal(tanggal)) ||
    (gender && cekPilihan(gender, DAFTAR_GENDER, 'Gender'));
  if (pesan) return tolak(res, pesan);

  req.filter = { tanggal, gender };
  next();
};