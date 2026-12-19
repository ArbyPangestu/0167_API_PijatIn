const jwt = require('jsonwebtoken');

// Memastikan request membawa access token yang valid (401 jika tidak)
const verifikasiToken = (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Akses ditolak, token tidak ada', data: null });
  }

  try {
    const isi = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.pengguna = { id: isi.id, role: isi.role };
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Token tidak valid atau kedaluwarsa', data: null });
  }
};

// Membatasi endpoint hanya untuk peran tertentu (403 jika tidak berhak)
const cekPeran = (...peranDiizinkan) => (req, res, next) => {
  if (!req.pengguna || !peranDiizinkan.includes(req.pengguna.role)) {
    return res.status(403).json({ success: false, message: 'Anda tidak memiliki akses ke fitur ini', data: null });
  }
  next();
};

module.exports = { verifikasiToken, cekPeran };