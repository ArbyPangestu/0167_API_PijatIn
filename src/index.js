require('dotenv').config({ quiet: true });
const express = require('express');
const pool = require('./config/database');
const routesV1 = require('./routes/v1');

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

// Body JSON tidak valid atau kesalahan lain di server
app.use((err, req, res, next) => {
  const status = err.status === 400 ? 400 : 500;
  const message = status === 400 ? 'Format data tidak valid' : 'Terjadi kesalahan pada server';
  res.status(status).json({ success: false, message, data: null });
});

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});