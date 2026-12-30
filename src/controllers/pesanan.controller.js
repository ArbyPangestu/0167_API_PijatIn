const PesananService = require('../services/pesanan.service');

// Daftar seluruh pesanan (Admin)
exports.getMany = async (req, res, next) => {
  try {
    const data = await PesananService.getAll(req.filter);
    res.status(200).json({ success: true, message: 'Data pesanan berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Riwayat pesanan milik Pelanggan
exports.getSaya = async (req, res, next) => {
  try {
    const data = await PesananService.getMilik(req.pengguna.id, req.filter);
    res.status(200).json({ success: true, message: 'Riwayat pesanan berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Detail pesanan
exports.getOne = async (req, res, next) => {
  try {
    const data = await PesananService.getById(req.params.id, req.pengguna);
    res.status(200).json({ success: true, message: 'Detail pesanan berhasil diambil', data });
  } catch (error) {
    next(error);
  }
};

// Buat pesanan (Pelanggan)
exports.create = async (req, res, next) => {
  try {
    const data = await PesananService.create(req.pengguna.id, req.body);
    res.status(201).json({ success: true, message: 'Pesanan berhasil dibuat', data });
  } catch (error) {
    next(error);
  }
};

// Ubah alamat pesanan (Pelanggan)
exports.updateAlamat = async (req, res, next) => {
  try {
    const data = await PesananService.updateAlamat(req.params.id, req.pengguna.id, req.body);
    res.status(200).json({ success: true, message: 'Alamat pesanan berhasil diubah', data });
  } catch (error) {
    next(error);
  }
};

// Batalkan pesanan (Pelanggan)
exports.batal = async (req, res, next) => {
  try {
    const data = await PesananService.batal(req.params.id, req.pengguna.id);
    res.status(200).json({ success: true, message: 'Pesanan berhasil dibatalkan', data });
  } catch (error) {
    next(error);
  }
};

// Ubah status pesanan (Admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const data = await PesananService.updateStatus(req.params.id, req.body.status);
    res.status(200).json({ success: true, message: 'Status pesanan berhasil diubah', data });
  } catch (error) {
    next(error);
  }
};

// Hapus pesanan (Admin)
exports.remove = async (req, res, next) => {
  try {
    await PesananService.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Pesanan berhasil dihapus', data: null });
  } catch (error) {
    next(error);
  }
};