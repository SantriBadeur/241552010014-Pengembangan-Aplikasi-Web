// index.js — Hello World Server
const express = require('express');
const app = express();
// Middleware bawaan Express: parse JSON otomatis
app.use(express.json());
app.use(require('cors')());
// Route pertama kita
app.get('/', (req, res) => {
res.json({ message: 'Hello World!' });
});
// Jalankan server di port 3000
app.listen(3000, () => {
console.log('Server berjalan di port 3000');
});
