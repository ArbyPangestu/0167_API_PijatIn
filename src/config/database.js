const mysql = require('mysql2/promise');

// Pool koneksi MySQL, konfigurasi diambil dari .env
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT),
  dateStrings: true
});

module.exports = pool;