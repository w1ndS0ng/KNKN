const pool = require('../config/database');
const crypto = require('crypto');
const { createToken } = require('../services/authService');

function verifyPassword(inputPassword, storedPassword) {
  if (!storedPassword) return false;
  if (!storedPassword.startsWith('scrypt$')) return false;

  const [, salt, storedHash] = storedPassword.split('$');
  if (!salt || !storedHash) return false;
  const computed = crypto.scryptSync(inputPassword, salt, 64).toString('hex');
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập username và mật khẩu' });
  }

  const [rows] = await pool.query(
    'SELECT id, username, password FROM users WHERE username = ? LIMIT 1',
    [username]
  );

  if (rows.length === 0 || !verifyPassword(password, rows[0].password)) {
    return res.status(401).json({ error: 'Sai thông tin đăng nhập' });
  }

  const user = { id: rows[0].id, username: rows[0].username };
  const token = createToken({ userId: user.id, username: user.username });
  return res.json({ token, user });
}

async function me(req, res) {
  return res.json({ user: req.user });
}

module.exports = { login, me };
