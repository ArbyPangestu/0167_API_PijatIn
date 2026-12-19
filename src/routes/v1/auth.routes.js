const express = require('express');
const authController = require('../../controllers/auth.controller');
const authVal = require('../../validations/auth.validation');
const { verifikasiToken } = require('../../middlewares/auth.middleware');

// Endpoint autentikasi /api/v1/auth
const router = express.Router();

router.post('/register', authVal.register, authController.register);
router.post('/login', authVal.login, authController.login);
router.post('/refresh', authVal.refreshToken, authController.refresh);
router.get('/profil', verifikasiToken, authController.profil);
router.post('/logout', verifikasiToken, authVal.refreshToken, authController.logout);

module.exports = router;