const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'UAS_SECRET_KEY_2026';

// a) Register — POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, nama, password } = req.body;

    // Validasi field wajib dan minimal 8 karakter
    if (!email || !nama || !password || password.length < 8) {
      return res.status(400).json({ message: 'Field wajib kosong atau password < 8 karakter' });
    }

    // Cek apakah email sudah terdaftar
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'Email sudah terdaftar' });
    }

    // Hash password menggunakan bcryptjs
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan user baru dengan role default "user"
    const newUser = await prisma.user.create({
      data: {
        email,
        nama,
        password: hashedPassword,
        role: 'user'
      }
    });

    // Kembalikan response sukses 201 Created sesuai kontrak dosen
    return res.status(201).json({
      message: 'Registrasi berhasil',
      user: {
        id: newUser.id,
        email: newUser.email,
        nama: newUser.nama,
        role: newUser.role,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// b) Login — POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi field wajib
    if (!email || !password) {
      return res.status(400).json({ message: 'Field wajib kosong' });
    }

    // Cari user berdasarkan email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    // Bandingkan password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    // Buat JWT token masa berlaku 7 hari (menyimpan userId, email, nama, role)
    const token = jwt.sign(
      { userId: user.id, email: user.email, nama: user.nama, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Kembalikan token beserta data user tanpa password
    return res.status(200).json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        email: user.email,
        nama: user.nama,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

module.exports = router;