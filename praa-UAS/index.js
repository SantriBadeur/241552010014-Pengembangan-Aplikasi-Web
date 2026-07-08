require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Import Routers & Middlewares
const authRoutes = require('./routes/auth');
const transaksiRoutes = require('./routes/transaksi');
const authGuard = require('./middleware/authGuard');

// Hubungkan Endpoint sesuai Kontrak API
app.use('/api/auth', authRoutes);

// Pasang authGuard global khusus untuk semua rute transaksi sesuai mandat soal nomor 4
app.use('/api/transaksi', authGuard, transaksiRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});