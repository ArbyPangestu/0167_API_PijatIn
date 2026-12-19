const express = require('express');
const layananController = require('../../controllers/layanan.controller');
const layananVal = require('../../validations/layanan.validation');
const { validasiId } = require('../../validations/aturan');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { PERAN } = require('../../utils/konstanta');

// Endpoint layanan /api/v1/layanan (lihat: Admin dan Pelanggan, kelola: Admin)
const router = express.Router();

router.use(verifikasiToken);

router.get('/', layananVal.cari, layananController.getMany);
router.get('/:id', validasiId, layananController.getOne);
router.post('/', cekPeran(PERAN.ADMIN), layananVal.simpan, layananController.create);
router.put('/:id', cekPeran(PERAN.ADMIN), validasiId, layananVal.simpan, layananController.update);
router.delete('/:id', cekPeran(PERAN.ADMIN), validasiId, layananController.remove);

module.exports = router;