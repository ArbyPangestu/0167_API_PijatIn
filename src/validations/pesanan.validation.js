const { POLA, rapikan, tolak, cekNama, cekWhatsapp, cekAlamat, cekLinkMaps, cekTanggal, cekPilihan, cekKataCari } = require('./aturan');
const { STATUS_PESANAN } = require('../utils/konstanta');

const DAFTAR_STATUS = Object.values(STATUS_PESANAN);

// Validasi id pilihan (layanan atau jadwal)
const cekIdPilihan = (id, label) => {
  if (id === undefined || id === null || id === '') return `${label} wajib dipilih`;
  if (!POLA.ID.test(String(id))) return `${label} tidak valid`;
  return null;
};

// Validasi buat pesanan: layanan, jadwal, dan data diri Pelanggan
exports.buat = (req, res, next) => {
  const body = req.body || {};
  const data = {
    service_id: body.service_id,
    schedule_id: body.schedule_id,
    nama: rapikan(body.nama),
    no_whatsapp: rapikan(body.no_whatsapp),
    alamat: rapikan(body.alamat),
    link_maps: rapikan(body.link_maps)
  };

  const pesan =
    cekIdPilihan(data.service_id, 'Layanan') ||
    cekIdPilihan(data.schedule_id, 'Jadwal') ||
    cekNama(data.nama) ||
    cekWhatsapp(data.no_whatsapp) ||
    cekAlamat(data.alamat) ||
    cekLinkMaps(data.link_maps);
  if (pesan) return tolak(res, pesan);

  req.body = {
    ...data,
    service_id: Number(data.service_id),
    schedule_id: Number(data.schedule_id),
    link_maps: data.link_maps || null
  };
  next();
};

// Validasi ubah alamat dan tautan Google Maps pesanan
exports.ubahAlamat = (req, res, next) => {
  const body = req.body || {};
  const data = {
    alamat: rapikan(body.alamat),
    link_maps: rapikan(body.link_maps)
  };

  const pesan = cekAlamat(data.alamat) || cekLinkMaps(data.link_maps);
  if (pesan) return tolak(res, pesan);

  req.body = { ...data, link_maps: data.link_maps || null };
  next();
};

// Validasi status baru dari Admin
exports.ubahStatus = (req, res, next) => {
  const body = req.body || {};
  const status = body.status;

  const pesan = cekPilihan(status, DAFTAR_STATUS, 'Status');
  if (pesan) return tolak(res, pesan);

  req.body = { status };
  next();
};

// Validasi pencarian riwayat pesanan Pelanggan: nama layanan dan status
exports.cariSaya = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  const status = req.query.status || '';

  const pesan = cekKataCari(cari) || (status && cekPilihan(status, DAFTAR_STATUS, 'Status'));
  if (pesan) return tolak(res, pesan);

  req.filter = { cari, status };
  next();
};

// Validasi pencarian pesanan Admin: nama Pelanggan, tanggal jadwal, dan status
exports.cariAdmin = (req, res, next) => {
  const cari = rapikan(req.query.cari);
  const tanggal = rapikan(req.query.tanggal);
  const status = req.query.status || '';

  const pesan =
    cekKataCari(cari) ||
    (tanggal && cekTanggal(tanggal)) ||
    (status && cekPilihan(status, DAFTAR_STATUS, 'Status'));
  if (pesan) return tolak(res, pesan);

  req.filter = { cari, tanggal, status };
  next();
};