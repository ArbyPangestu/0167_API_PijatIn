const TerapisService = require('../services/terapis.service');

// Daftar, pencarian, dan penyaringan terapis
exports.getMany = async (req, res, next) => {
  try {
    const data = await TerapisService.getAll(req.filter);
    res.status(200).json({ success: true, message: 'Data terapis berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Detail terapis
exports.getOne = async (req, res, next) => {
  try {
    const data = await TerapisService.getById(req.params.id);
    res.status(200).json({ success: true, message: 'Detail terapis berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Tambah terapis
exports.create = async (req, res, next) => {
  try {
    const data = await TerapisService.create(req.body);
    res.status(201).json({ success: true, message: 'Terapis berhasil ditambahkan', data });
  } catch (error) {
    next(error);
  }
};

// Ubah terapis
exports.update = async (req, res, next) => {
  try {
    const data = await TerapisService.update(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Terapis berhasil diubah', data });
  } catch (error) {
    next(error);
  }
};

// Hapus terapis
exports.remove = async (req, res, next) => {
  try {
    await TerapisService.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Terapis berhasil dihapus', data: null });
  } catch (error) {
    next(error);
  }
};