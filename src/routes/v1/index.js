const express = require('express');
const authRoutes = require('./auth.routes');

// Router utama /api/v1, route tiap fitur didaftarkan di sini
const router = express.Router();

router.use('/auth', authRoutes);

module.exports = router;