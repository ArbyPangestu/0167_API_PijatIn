// Error dengan kode status HTTP yang dikirim ke aplikasi
class ErrorAplikasi extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = ErrorAplikasi;