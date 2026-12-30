const express = require('express');
const penggunaController = require('../../controllers/pengguna.controller');
const penggunaVal = require('../../validations/pengguna.validation');
const { validasiId } = require('../../validations/aturan');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { PERAN } = require('../../utils/konstanta');

// Endpoint pengguna /api/v1/pengguna (khusus Admin)
const router = express.Router();

router.use(verifikasiToken, cekPeran(PERAN.ADMIN));

router.get('/', penggunaVal.cari, penggunaController.getMany);
router.get('/:id', validasiId, penggunaController.getOne);
router.post('/', penggunaVal.tambah, penggunaController.create);
router.put('/:id', validasiId, penggunaVal.ubah, penggunaController.update);
router.delete('/:id', validasiId, penggunaController.remove);

module.exports = router;