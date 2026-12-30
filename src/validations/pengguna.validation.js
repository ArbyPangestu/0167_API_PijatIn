const { rapikan, tolak, cekEmail, cekPassword, cekNama, cekWhatsapp, cekAlamat, cekLinkMaps, cekPilihan, cekKataCari } = require('./aturan');
const { PERAN } = require('../utils/konstanta');

const DAFTAR_PERAN = Object.values(PERAN);

// Mengambil data diri dari body (nama, nomor WhatsApp, alamat, tautan Google Maps)
const ambilDataDiri = (body) => ({
  nama: rapikan(body.nama),
  no_whatsapp: rapikan(body.no_whatsapp),
  alamat: rapikan(body.alamat),
  link_maps: rapikan(body.link_maps)
});

// Mengubah isian kosong menjadi null sebelum disimpan
const kosongJadiNull = (data) => ({
  nama: data.nama,
  no_whatsapp: data.no_whatsapp || null,
  alamat: data.alamat || null,
  link_maps: data.link_maps || null
});

// Validasi tambah akun oleh Admin: email, password, peran, dan nama
exports.tambah = (req, res, next) => {
  const body = req.body || {};
  const data = {
    email: rapikan(body.email).toLowerCase(),
    password: typeof body.password === 'string' ? body.password : '',
    role: body.role,
    nama: rapikan(body.nama)
  };

  const pesan =
    cekEmail(data.email) ||
    cekPassword(data.password) ||
    cekPilihan(data.role, DAFTAR_PERAN, 'Peran') ||
    cekNama(data.nama);
  if (pesan) return tolak(res, pesan);

  req.body = data;
  next();
};

// Validasi ubah akun oleh Admin: nama wajib, data lain diperiksa jika diisi
exports.ubah = (req, res, next) => {
  const data = ambilDataDiri(req.body || {});

  const pesan =
    cekNama(data.nama) ||
    (data.no_whatsapp && cekWhatsapp(data.no_whatsapp)) ||
    (data.alamat && cekAlamat(data.alamat)) ||
    cekLinkMaps(data.link_maps);
  if (pesan) return tolak(res, pesan);

  req.body = kosongJadiNull(data);
  next();
};

// Validasi ubah profil Pelanggan: aturan sama dengan form data diri pemesanan
exports.profil = (req, res, next) => {
  const data = ambilDataDiri(req.body || {});

  const pesan =
    cekNama(data.nama) ||
    cekWhatsapp(data.no_whatsapp) ||
    cekAlamat(data.alamat) ||
    cekLinkMaps(data.link_maps);
  if (pesan) return tolak(res, pesan);

  req.body = kosongJadiNull(data);
  next();
};

// Validasi pencarian pengguna: nama atau email, filter peran (opsional)
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  const role = req.query.role || '';

  const pesan = cekKataCari(cari) || (role && cekPilihan(role, DAFTAR_PERAN, 'Peran'));
  if (pesan) return tolak(res, pesan);

  req.filter = { cari, role };
  next();
};