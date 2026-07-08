const express = require('express');
const router = express.Router();
const prisma = require('../db');

// f) Ringkasan Keuangan — GET /api/transaksi/ringkasan (Harus sebelum /:id)
router.get('/ringkasan', async (req, res) => {
  try {
    const isUserAdmin = req.user.role === 'admin';
    const filter = isUserAdmin ? {} : { userId: req.user.userId };

    const transaksi = await prisma.transaksi.findMany({ where: filter });

    let totalPemasukan = 0;
    let totalPengeluaran = 0;

    transaksi.forEach(t => {
      if (t.jenis === 'pemasukan') totalPemasukan += t.jumlah;
      if (t.jenis === 'pengeluaran') totalPengeluaran += t.jumlah;
    });

    return res.status(200).json({
      totalPemasukan,
      totalPengeluaran,
      saldo: totalPemasukan - totalPengeluaran
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// a) Tambah Transaksi — POST /api/transaksi
router.post('/', async (req, res) => {
  const { judul, jumlah, jenis, kategori, tanggal } = req.body;

  if (!judul || jumlah === undefined || !jenis || !kategori) {
    return res.status(400).json({ message: 'Field wajib kosong, jenis tidak valid, atau jumlah bukan angka positif' });
  }

  if (jenis !== 'pemasukan' && jenis !== 'pengeluaran') {
    return res.status(400).json({ message: 'Field wajib kosong, jenis tidak valid, atau jumlah bukan angka positif' });
  }

  if (typeof jumlah !== 'number' || jumlah <= 0) {
    return res.status(400).json({ message: 'Field wajib kosong, jenis tidak valid, atau jumlah bukan angka positif' });
  }

  try {
    const transaksiBaru = await prisma.transaksi.create({
      data: {
        judul,
        jumlah: parseFloat(jumlah), // Memastikan bertipe Float/Number agar SQLite aman
        jenis,
        kategori,
        tanggal: tanggal ? new Date(tanggal) : new Date(),
        userId: req.user.userId
      }
    });

    // DISESUAIKAN: Mengembalikan objek sesuai instruksi gambar dosen "transaksi: { ... }"
    return res.status(201).json({
      message: 'Transaksi berhasil ditambahkan',
      transaksi: {
        id: transaksiBaru.id,
        judul: transaksiBaru.judul,
        jumlah: transaksiBaru.jumlah,
        jenis: transaksiBaru.jenis,
        kategori: transaksiBaru.kategori,
        tanggal: transaksiBaru.tanggal,
        userId: transaksiBaru.userId,
        createdAt: transaksiBaru.createdAt,
        updatedAt: transaksiBaru.updatedAt
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// b) Lihat Semua Transaksi — GET /api/transaksi
router.get('/', async (req, res) => {
  try {
    const isUserAdmin = req.user.role === 'admin';
    const filter = isUserAdmin ? {} : { userId: req.user.userId };

    const daftarTransaksi = await prisma.transaksi.findMany({
      where: filter,
      orderBy: { tanggal: 'desc' },
      include: {
        user: {
          select: { id: true, nama: true, email: true }
        }
      }
    });

    return res.status(200).json(daftarTransaksi);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// c) Detail Transaksi — GET /api/transaksi/:id
router.get('/:id', async (req, res) => {
  try {
    const idTransaksi = parseInt(req.params.id);
    const transaksi = await prisma.transaksi.findUnique({
      where: { id: idTransaksi },
      include: { user: { select: { id: true, nama: true, email: true } } }
    });

    if (!transaksi) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }

    if (transaksi.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Transaksi bukan milik user dan bukan admin' });
    }

    return res.status(200).json(transaksi);
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// d) Update Transaksi — PUT /api/transaksi/:id
router.put('/:id', async (req, res) => {
  try {
    const idTransaksi = parseInt(req.params.id);
    const { judul, jumlah, jenis, kategori, tanggal } = req.body;

    const transaksi = await prisma.transaksi.findUnique({ where: { id: idTransaksi } });

    if (!transaksi) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }

    if (transaksi.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Transaksi bukan milik user dan bukan admin' });
    }

    if (jenis && jenis !== 'pemasukan' && jenis !== 'pengeluaran') {
      return res.status(400).json({ message: 'jenis tidak valid atau jumlah bukan angka positif' });
    }

    if (jumlah !== undefined && (typeof jumlah !== 'number' || jumlah <= 0)) {
      return res.status(400).json({ message: 'jenis tidak valid atau jumlah bukan angka positif' });
    }

    const transaksiUpdate = await prisma.transaksi.update({
      where: { id: idTransaksi },
      data: {
        judul,
        jumlah: jumlah !== undefined ? parseFloat(jumlah) : undefined,
        jenis,
        kategori,
        tanggal: tanggal ? new Date(tanggal) : undefined
      }
    });

    return res.status(200).json({
      message: 'Transaksi berhasil diupdate',
      transaksi: transaksiUpdate
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// e) Hapus Transaksi — DELETE /api/transaksi/:id
router.delete('/:id', async (req, res) => {
  try {
    const idTransaksi = parseInt(req.params.id);
    const transaksi = await prisma.transaksi.findUnique({ where: { id: idTransaksi } });

    if (!transaksi) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }

    if (transaksi.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Transaksi bukan milik user dan bukan admin' });
    }

    await prisma.transaksi.delete({ where: { id: idTransaksi } });

    return res.status(200).json({ message: 'Transaksi berhasil dihapus' });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

module.exports = router;