// index.js — Hello World Server
const express = require('express');
const app = express();
// Middleware bawaan Express: parse JSON otomatis
app.use(express.json());
app.use(require('cors')());

// ─── DATA AWAL (simulasi database) ─────────────────────
let products = [
{ id: 1, nama: 'Apel Fuji', kategori: 'buah', harga: 15000, stok:
100 },
{ id: 2, nama: 'Jeruk Mandarin', kategori: 'buah', harga: 8000,
stok: 50 },
{ id: 3, nama: 'Wortel', kategori: 'sayur', harga: 5000, stok:
200 },
{ id: 4, nama: 'Bayam', kategori: 'sayur', harga: 3000, stok: 150
},
{ id: 5, nama: 'Susu Ultra', kategori: 'minuman', harga: 18000,
stok: 30 },
];
let nextId = 6; // counter auto-increment

// ─── GET /products — ambil semua produk ────────────────
app.get('/products' , (req, res) => {
res.json(products);
});
// ─── GET /products/:id — satu produk ─────────────────
app.get('/products/:id' , (req, res) => {
const p = products. find(p => p.id == req.params.id);
if (!p) return res. status(404).json({ error: 'Produk tidak ditemukan' });
res.json(p);
});
// ─── POST /products — buat produk baru ─────────────────
app.post('/products' , (req, res) => {
const { nama, kategori, harga, stok = 0 } = req.body;
// Validasi field wajib
if (!nama) return res. status(400).json({ error: 'nama wajib diisi' });
if (!harga) return res. status(400).json({ error: 'harga wajib diisi' });
if (harga <= 0 ) return res. status(400).json({ error: 'harga harus positif'
});
const produkBaru = { id: nextId++, nama, kategori, harga, stok,
createdAt: new Date().toISOString() };
products. push(produkBaru);
res.status(201).json(produkBaru);
});

// Jalankan server di port 3000
app.listen(4000, () => {
console.log('Server berjalan di port 4000');
});
