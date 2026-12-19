const express = require('express');
const authRoutes = require('./auth.routes');
const layananRoutes = require('./layanan.routes');
const terapisRoutes = require('./terapis.routes');

// Router utama /api/v1, route tiap fitur didaftarkan di sini
const router = express.Router();

router.use('/auth', authRoutes);
router.use('/layanan', layananRoutes);
router.use('/terapis', terapisRoutes);

module.exports = router;