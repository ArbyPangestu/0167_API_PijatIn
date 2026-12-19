-- Akun Admin pertama (password Admin12345, disimpan sebagai hash bcrypt)
USE pijatin;

INSERT IGNORE INTO users (email, password, role, nama)
VALUES ('admin@pijatin.com', '$2b$10$ECoDcNjwGwxr2SDB.lLX4.c8Cw900CBsSfY74B7Xx/U0wZKoQSuXy', 'admin', 'Admin PijatIn');