const pool = require('../config/database');
const { createToken } = require('../services/authService');

async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập username và mật khẩu' });
  }

  const [rows] = await pool.query(
    'SELECT id, username, password FROM users WHERE username = ? LIMIT 1',
    [username]
  );

  if (rows.length === 0 || rows[0].password !== password) {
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
