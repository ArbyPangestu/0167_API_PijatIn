const express = require('express');
const pesananController = require('../../controllers/pesanan.controller');
const pesananVal = require('../../validations/pesanan.validation');
const { validasiId } = require('../../validations/aturan');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { PERAN } = require('../../utils/konstanta');

// Endpoint pesanan /api/v1/pesanan (buat, ubah, batal: Pelanggan, kelola status dan hapus: Admin)
const router = express.Router();

router.use(verifikasiToken);

// Route /saya harus di atas /:id
router.get('/saya', cekPeran(PERAN.PELANGGAN), pesananVal.cariSaya, pesananController.getSaya);

router.get('/', cekPeran(PERAN.ADMIN), pesananVal.cariAdmin, pesananController.getMany);
router.get('/:id', validasiId, pesananController.getOne);
router.post('/', cekPeran(PERAN.PELANGGAN), pesananVal.buat, pesananController.create);
router.put('/:id', cekPeran(PERAN.PELANGGAN), validasiId, pesananVal.ubahAlamat, pesananController.updateAlamat);
router.patch('/:id/batal', cekPeran(PERAN.PELANGGAN), validasiId, pesananController.batal);
router.patch('/:id/status', cekPeran(PERAN.ADMIN), validasiId, pesananVal.ubahStatus, pesananController.updateStatus);
router.delete('/:id', cekPeran(PERAN.ADMIN), validasiId, pesananController.remove);

module.exports = router;