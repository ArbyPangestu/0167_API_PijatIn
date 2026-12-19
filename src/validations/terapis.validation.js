const { rapikan, tolak, cekNama, cekPilihan, cekKataCari } = require('./aturan');
const { GENDER, STATUS_TERAPIS } = require('../utils/konstanta');

const DAFTAR_GENDER = Object.values(GENDER);
const DAFTAR_STATUS = Object.values(STATUS_TERAPIS);

// Validasi tambah terapis: nama dan gender (status awal selalu aktif)
exports.tambah = (req, res, next) => {
  const body = req.body || {};
  const data = {
    nama: rapikan(body.nama),
    gender: body.gender
  };

  const pesan =
    cekNama(data.nama, 'Nama terapis') ||
    cekPilihan(data.gender, DAFTAR_GENDER, 'Gender');
  if (pesan) return tolak(res, pesan);

  req.body = data;
  next();
};

// Validasi ubah terapis: nama, gender, dan status
exports.ubah = (req, res, next) => {
  const body = req.body || {};
  const data = {
    nama: rapikan(body.nama),
    gender: body.gender,
    status: body.status
  };

  const pesan =
    cekNama(data.nama, 'Nama terapis') ||
    cekPilihan(data.gender, DAFTAR_GENDER, 'Gender') ||
    cekPilihan(data.status, DAFTAR_STATUS, 'Status');
  if (pesan) return tolak(res, pesan);

  req.body = data;
  next();
};

// Validasi pencarian terapis: kata kunci nama, filter gender dan status (opsional)
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  const gender = req.query.gender || '';
  const status = req.query.status || '';

  const pesan =
    cekKataCari(cari) ||
    (gender && cekPilihan(gender, DAFTAR_GENDER, 'Gender')) ||
    (status && cekPilihan(status, DAFTAR_STATUS, 'Status'));
  if (pesan) return tolak(res, pesan);

  req.filter = { cari, gender, status };
  next();
};