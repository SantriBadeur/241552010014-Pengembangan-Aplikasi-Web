require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
// Izinkan akses dari domain frontend (CORS)
app.use(cors({
origin: process.env.FRONTEND_URL || '*',
credentials: true
}));
// Agar bisa baca req.body berformat JSON
app.use(express.json());
// Health check — test apakah server sudah jalan
app.get('/', (req, res) => res.json({ status: 'ok', app: 'todo-api' }));
// Daftarkan routes — semua endpoint /api/todos ada di sini
app.use('/api/todos', require('./routes/todos'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
console.log(`✓ Server jalan di http://localhost:${PORT}`);
});
