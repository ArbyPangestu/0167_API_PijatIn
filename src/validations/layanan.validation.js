const { BATAS, rapikan, tolak, cekNama, cekTeks, cekAngkaBulat, cekKataCari } = require('./aturan');

// Validasi data layanan untuk tambah dan ubah
exports.simpan = (req, res, next) => {
  const body = req.body || {};
  const data = {
    nama_layanan: rapikan(body.nama_layanan),
    deskripsi: rapikan(body.deskripsi),
    durasi_menit: body.durasi_menit,
    tarif: body.tarif
  };

  const pesan =
    cekNama(data.nama_layanan, 'Nama layanan') ||
    cekTeks(data.deskripsi, 'Deskripsi', BATAS.DESKRIPSI_MIN, BATAS.DESKRIPSI_MAKS) ||
    cekAngkaBulat(data.durasi_menit, 'Durasi', BATAS.DURASI_MIN, BATAS.DURASI_MAKS, 'menit') ||
    cekAngkaBulat(data.tarif, 'Tarif', BATAS.TARIF_MIN, BATAS.TARIF_MAKS);
  if (pesan) return tolak(res, pesan);

  req.body = { ...data, durasi_menit: Number(data.durasi_menit), tarif: Number(data.tarif) };
  next();
};

// Validasi kata kunci pencarian layanan
exports.cari = (req, res, next) => {
  const cari = rapikan(req.query.cari);

  const pesan = cekKataCari(cari);
  if (pesan) return tolak(res, pesan);

  req.filter = { cari };
  next();
};