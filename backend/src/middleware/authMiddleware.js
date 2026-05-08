const pool = require('../config/database');
const { verifyToken } = require('../services/authService');

async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return next();

  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload?.userId) return next();

  const [rows] = await pool.query('SELECT id, username FROM users WHERE id = ?', [payload.userId]);
  if (rows.length > 0) req.user = rows[0];
  return next();
}

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập' });
  }

  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload?.userId) {
    return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ' });
  }

  const [rows] = await pool.query('SELECT id, username FROM users WHERE id = ?', [payload.userId]);
  if (rows.length === 0) {
    return res.status(401).json({ error: 'Tài khoản không tồn tại' });
  }

  req.user = rows[0];
  return next();
}

module.exports = { optionalAuth, requireAuth };
