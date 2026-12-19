const JadwalService = require('../services/jadwal.service');

// Daftar dan pencarian seluruh jadwal (Admin)
exports.getMany = async (req, res, next) => {
  try {
    const data = await JadwalService.getAll(req.filter);
    res.status(200).json({ success: true, message: 'Data jadwal berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Daftar jadwal tersedia (Pelanggan)
exports.getTersedia = async (req, res, next) => {
  try {
    const data = await JadwalService.getTersedia(req.filter);
    res.status(200).json({ success: true, message: 'Data jadwal tersedia berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Detail jadwal
exports.getOne = async (req, res, next) => {
  try {
    const data = await JadwalService.getById(req.params.id);
    res.status(200).json({ success: true, message: 'Detail jadwal berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Tambah jadwal
exports.create = async (req, res, next) => {
  try {
    const data = await JadwalService.create(req.body);
    res.status(201).json({ success: true, message: 'Jadwal berhasil ditambahkan', data });
  } catch (error) {
    next(error);
  }
};

// Ubah jadwal
exports.update = async (req, res, next) => {
  try {
    const data = await JadwalService.update(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Jadwal berhasil diubah', data });
  } catch (error) {
    next(error);
  }
};

// Hapus jadwal
exports.remove = async (req, res, next) => {
  try {
    await JadwalService.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Jadwal berhasil dihapus', data: null });
  } catch (error) {
    next(error);
  }
};