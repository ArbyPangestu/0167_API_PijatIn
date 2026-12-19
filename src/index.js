require('dotenv').config({ quiet: true });
const express = require('express');
const pool = require('./config/database');
const routesV1 = require('./routes/v1');
const ErrorAplikasi = require('./utils/ErrorAplikasi');

const app = express();
app.use(express.json());

// Mengecek server dan koneksi database
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ success: true, message: 'Server dan database berjalan', data: null });
  } catch (error) {
    res.status(503).json({ success: false, message: 'Database tidak terhubung', data: null });
  }
});

app.use('/api/v1', routesV1);

// Endpoint yang tidak terdaftar
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan', data: null });
});

// Penanganan error dari service, body JSON tidak valid, dan kesalahan server
app.use((err, req, res, next) => {
  if (err instanceof ErrorAplikasi) {
    return res.status(err.status).json({ success: false, message: err.message, data: null });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Format data tidak valid', data: null });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server', data: null });
});

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});