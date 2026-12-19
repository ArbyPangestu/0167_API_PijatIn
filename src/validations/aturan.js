// Batas panjang dan nilai yang dipakai semua validasi
const BATAS = {
  EMAIL_MAKS: 100,
  PASSWORD_MIN: 8,
  PASSWORD_MAKS: 64,
  NAMA_MIN: 3,
  NAMA_MAKS: 100,
  WHATSAPP_MIN: 10,
  WHATSAPP_MAKS: 15,
  ALAMAT_MIN: 10,
  ALAMAT_MAKS: 500,
  LINK_MAPS_MAKS: 255,
  KATA_CARI_MAKS: 100
};

// Pola teks yang diizinkan
const POLA = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  HURUF_SPASI: /^[A-Za-z ]+$/,
  ADA_HURUF: /[A-Za-z]/,
  ADA_ANGKA: /[0-9]/,
  ADA_SPASI: /\s/,
  WHATSAPP: /^(08|62)[0-9]+$/,
  ALAMAT: /^[A-Za-z0-9 .,\/\-\r\n]+$/
};

// Host tautan Google Maps yang diterima
const HOST_MAPS = ['maps.app.goo.gl', 'maps.google.com', 'goo.gl', 'google.com', 'www.google.com', 'google.co.id', 'www.google.co.id'];

// Merapikan teks: membuang spasi di awal/akhir dan spasi ganda
const rapikan = (nilai) => (typeof nilai === 'string' ? nilai.trim().replace(/ {2,}/g, ' ') : '');

// Mengirim respons 400 dengan pesan validasi
const tolak = (res, message) => res.status(400).json({ success: false, message, data: null });

// Validasi email: wajib, maks 100 karakter, format valid
const cekEmail = (email) => {
  if (!email) return 'Email wajib diisi';
  if (email.length > BATAS.EMAIL_MAKS) return `Email maksimal ${BATAS.EMAIL_MAKS} karakter`;
  if (!POLA.EMAIL.test(email)) return 'Format email tidak valid';
  return null;
};

// Validasi password: min 8, maks 64, tanpa spasi, ada huruf dan angka
const cekPassword = (password) => {
  if (!password) return 'Password wajib diisi';
  if (POLA.ADA_SPASI.test(password)) return 'Password tidak boleh mengandung spasi';
  if (password.length < BATAS.PASSWORD_MIN) return `Password minimal ${BATAS.PASSWORD_MIN} karakter`;
  if (password.length > BATAS.PASSWORD_MAKS) return `Password maksimal ${BATAS.PASSWORD_MAKS} karakter`;
  if (!POLA.ADA_HURUF.test(password) || !POLA.ADA_ANGKA.test(password)) {
    return 'Password harus mengandung huruf dan angka';
  }
  return null;
};

// Validasi nama: wajib, hanya huruf dan spasi, 3-100 karakter
const cekNama = (nama, label = 'Nama') => {
  if (!nama) return `${label} wajib diisi`;
  if (!POLA.HURUF_SPASI.test(nama)) return `${label} hanya boleh berisi huruf dan spasi`;
  if (nama.length < BATAS.NAMA_MIN || nama.length > BATAS.NAMA_MAKS) {
    return `${label} harus ${BATAS.NAMA_MIN} sampai ${BATAS.NAMA_MAKS} karakter`;
  }
  return null;
};

// Validasi nomor WhatsApp: angka 10-15 digit, diawali 08 atau 62
const cekWhatsapp = (nomor) => {
  if (!nomor) return 'Nomor WhatsApp wajib diisi';
  if (!/^[0-9]+$/.test(nomor)) return 'Nomor WhatsApp hanya boleh berisi angka';
  if (nomor.length < BATAS.WHATSAPP_MIN || nomor.length > BATAS.WHATSAPP_MAKS) {
    return `Nomor WhatsApp harus ${BATAS.WHATSAPP_MIN} sampai ${BATAS.WHATSAPP_MAKS} digit`;
  }
  if (!POLA.WHATSAPP.test(nomor)) return 'Nomor WhatsApp harus diawali 08 atau 62';
  return null;
};

// Validasi alamat: wajib, 10-500 karakter, huruf, angka, dan tanda baca alamat
const cekAlamat = (alamat) => {
  if (!alamat) return 'Alamat wajib diisi';
  if (alamat.length < BATAS.ALAMAT_MIN || alamat.length > BATAS.ALAMAT_MAKS) {
    return `Alamat harus ${BATAS.ALAMAT_MIN} sampai ${BATAS.ALAMAT_MAKS} karakter`;
  }
  if (!POLA.ALAMAT.test(alamat)) return 'Alamat hanya boleh berisi huruf, angka, spasi, dan tanda . , / -';
  return null;
};

// Validasi tautan Google Maps: opsional, URL http/https dari Google Maps
const cekLinkMaps = (link) => {
  if (!link) return null;
  if (link.length > BATAS.LINK_MAPS_MAKS) return `Tautan Google Maps maksimal ${BATAS.LINK_MAPS_MAKS} karakter`;
  let url;
  try {
    url = new URL(link);
  } catch (error) {
    return 'Tautan Google Maps tidak valid';
  }
  const host = url.hostname.toLowerCase();
  const protokolValid = url.protocol === 'http:' || url.protocol === 'https:';
  const butuhPathMaps = !['maps.app.goo.gl', 'maps.google.com'].includes(host);
  const pathValid = !butuhPathMaps || url.pathname.startsWith('/maps');
  if (!protokolValid || !HOST_MAPS.includes(host) || !pathValid) return 'Tautan Google Maps tidak valid';
  return null;
};

// Validasi pilihan: nilai harus salah satu dari daftar
const cekPilihan = (nilai, daftar, label) => {
  if (!nilai) return `${label} wajib dipilih`;
  if (!daftar.includes(nilai)) return `${label} tidak valid`;
  return null;
};

module.exports = {
  BATAS,
  POLA,
  rapikan,
  tolak,
  cekEmail,
  cekPassword,
  cekNama,
  cekWhatsapp,
  cekAlamat,
  cekLinkMaps,
  cekPilihan
};