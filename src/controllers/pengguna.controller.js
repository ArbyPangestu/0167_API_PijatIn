const PenggunaService = require('../services/pengguna.service');

// Daftar dan pencarian pengguna (Admin)
exports.getMany = async (req, res, next) => {
  try {
    const data = await PenggunaService.getAll(req.filter);
    res.status(200).json({ success: true, message: 'Data pengguna berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Detail pengguna (Admin)
exports.getOne = async (req, res, next) => {
  try {
    const data = await PenggunaService.getById(req.params.id);
    res.status(200).json({ success: true, message: 'Detail pengguna berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Tambah akun (Admin)
exports.create = async (req, res, next) => {
  try {
    const data = await PenggunaService.create(req.body);
    res.status(201).json({ success: true, message: 'Pengguna berhasil ditambahkan', data });
  } catch (error) {
    next(error);
  }
};

// Ubah data pengguna (Admin)
exports.update = async (req, res, next) => {
  try {
    const data = await PenggunaService.update(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Pengguna berhasil diubah', data });
  } catch (error) {
    next(error);
  }
};

// Hapus pengguna (Admin)
exports.remove = async (req, res, next) => {
  try {
    await PenggunaService.delete(req.params.id, req.pengguna.id);
    res.status(200).json({ success: true, message: 'Pengguna berhasil dihapus', data: null });
  } catch (error) {
    next(error);
  }
};

// Lihat profil sendiri (Pelanggan)
exports.getProfil = async (req, res, next) => {
  try {
    const data = await PenggunaService.getById(req.pengguna.id);
    res.status(200).json({ success: true, message: 'Profil berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Ubah profil sendiri (Pelanggan)
exports.updateProfil = async (req, res, next) => {
  try {
    const data = await PenggunaService.update(req.pengguna.id, req.body);
    res.status(200).json({ success: true, message: 'Profil berhasil diubah', data });
  } catch (error) {
    next(error);
  }
};