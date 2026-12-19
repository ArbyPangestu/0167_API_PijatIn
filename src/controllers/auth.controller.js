const AuthService = require('../services/auth.service');

// Register akun pelanggan baru
exports.register = async (req, res, next) => {
  try {
    const data = await AuthService.register(req.body);
    res.status(201).json({ success: true, message: 'Registrasi berhasil, silakan login', data });
  } catch (error) {
    next(error);
  }
};

// Login dan mendapatkan token
exports.login = async (req, res, next) => {
  try {
    const data = await AuthService.login(req.body);
    res.status(200).json({ success: true, message: 'Login berhasil', data });
  } catch (error) {
    next(error);
  }
};

// Memperbarui access token
exports.refresh = async (req, res, next) => {
  try {
    const data = await AuthService.refresh(req.body.refresh_token);
    res.status(200).json({ success: true, message: 'Token berhasil diperbarui', data });
  } catch (error) {
    next(error);
  }
};

// Mengambil data akun yang sedang login
exports.profil = async (req, res, next) => {
  try {
    const data = await AuthService.profil(req.pengguna.id);
    res.status(200).json({ success: true, message: 'Data akun berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Logout dan menghapus refresh token
exports.logout = async (req, res, next) => {
  try {
    await AuthService.logout(req.pengguna.id, req.body.refresh_token);
    res.status(200).json({ success: true, message: 'Logout berhasil', data: null });
  } catch (error) {
    next(error);
  }
};