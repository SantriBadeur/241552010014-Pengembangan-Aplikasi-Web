module.exports = (req, res, next) => {
  // Dipasang setelah authGuard, jadi req.user dijamin sudah ada
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  
  return res.status(403).json({ message: 'Akses ditolak, khusus admin' });
};