const express = require('express');
const penggunaController = require('../../controllers/pengguna.controller');
const penggunaVal = require('../../validations/pengguna.validation');
const { verifikasiToken, cekPeran } = require('../../middlewares/auth.middleware');
const { PERAN } = require('../../utils/konstanta');

// Endpoint profil /api/v1/profil (khusus Pelanggan)
const router = express.Router();

router.use(verifikasiToken, cekPeran(PERAN.PELANGGAN));

router.get('/', penggunaController.getProfil);
router.put('/', penggunaVal.profil, penggunaController.updateProfil);

module.exports = router;