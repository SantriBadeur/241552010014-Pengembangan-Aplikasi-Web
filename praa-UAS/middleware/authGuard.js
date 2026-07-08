const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'UAS_SECRET_KEY_2026';

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Pastikan token ada dan berformat "Bearer <token>"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token tidak ada atau tidak valid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Menyimpan data token (userId, email, nama, role) ke req.user
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token tidak ada atau tidak valid' });
  }
};