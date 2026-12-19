const LayananService = require('../services/layanan.service');

// Daftar dan pencarian layanan
exports.getMany = async (req, res, next) => {
  try {
    const data = await LayananService.getAll(req.filter.cari);
    res.status(200).json({ success: true, message: 'Data layanan berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Detail layanan
exports.getOne = async (req, res, next) => {
  try {
    const data = await LayananService.getById(req.params.id);
    res.status(200).json({ success: true, message: 'Detail layanan berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Tambah layanan
exports.create = async (req, res, next) => {
  try {
    const data = await LayananService.create(req.body);
    res.status(201).json({ success: true, message: 'Layanan berhasil ditambahkan', data });
  } catch (error) {
    next(error);
  }
};

// Ubah layanan
exports.update = async (req, res, next) => {
  try {
    const data = await LayananService.update(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Layanan berhasil diubah', data });
  } catch (error) {
    next(error);
  }
};

// Hapus layanan
exports.remove = async (req, res, next) => {
  try {
    await LayananService.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Layanan berhasil dihapus', data: null });
  } catch (error) {
    next(error);
  }
};