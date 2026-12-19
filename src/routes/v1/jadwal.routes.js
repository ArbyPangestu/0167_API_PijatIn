const express = require('express');
const jadwalController = require('../../controllers/jadwal.controller');
const jadwalVal = require('../../validations/jadwal.validation');
const { validasiId } = require('../../validations/aturan');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { PERAN } = require('../../utils/konstanta');

// Endpoint jadwal /api/v1/jadwal (jadwal tersedia: Pelanggan, kelola: Admin)
const router = express.Router();

router.use(verifikasiToken);

// Route /tersedia harus di atas /:id
router.get('/tersedia', cekPeran(PERAN.PELANGGAN), jadwalVal.cariTersedia, jadwalController.getTersedia);

router.get('/', cekPeran(PERAN.ADMIN), jadwalVal.cariAdmin, jadwalController.getMany);
router.get('/:id', cekPeran(PERAN.ADMIN), validasiId, jadwalController.getOne);
router.post('/', cekPeran(PERAN.ADMIN), jadwalVal.simpan, jadwalController.create);
router.put('/:id', cekPeran(PERAN.ADMIN), validasiId, jadwalVal.simpan, jadwalController.update);
router.delete('/:id', cekPeran(PERAN.ADMIN), validasiId, jadwalController.remove);

module.exports = router;