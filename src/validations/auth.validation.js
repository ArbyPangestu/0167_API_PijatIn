const { rapikan, tolak, cekEmail, cekPassword } = require('./aturan');

// Validasi register: email dan password sesuai aturan
exports.register = (req, res, next) => {
  const body = req.body || {};
  const email = rapikan(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  const pesan = cekEmail(email) || cekPassword(password);
  if (pesan) return tolak(res, pesan);

  req.body = { email, password };
  next();
};

// Validasi login: email dan password wajib diisi
exports.login = (req, res, next) => {
  const body = req.body || {};
  const email = rapikan(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) return tolak(res, 'Email dan password wajib diisi');

  req.body = { email, password };
  next();
};

// Validasi refresh token untuk refresh dan logout
exports.refreshToken = (req, res, next) => {
  const body = req.body || {};
  const refreshToken = typeof body.refresh_token === 'string' ? body.refresh_token.trim() : '';

  if (!refreshToken) return tolak(res, 'Refresh token wajib diisi');

  req.body = { refresh_token: refreshToken };
  next();
};