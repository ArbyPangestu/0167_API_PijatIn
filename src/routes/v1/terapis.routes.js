const express = require('express');
const terapisController = require('../../controllers/terapis.controller');
const terapisVal = require('../../validations/terapis.validation');
const { validasiId } = require('../../validations/aturan');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { PERAN } = require('../../utils/konstanta');

// Endpoint terapis /api/v1/terapis (khusus Admin)
const router = express.Router();

router.use(verifikasiToken, cekPeran(PERAN.ADMIN));

router.get('/', terapisVal.cari, terapisController.getMany);
router.get('/:id', validasiId, terapisController.getOne);
router.post('/', terapisVal.tambah, terapisController.create);
router.put('/:id', validasiId, terapisVal.ubah, terapisController.update);
router.delete('/:id', validasiId, terapisController.remove);

module.exports = router;