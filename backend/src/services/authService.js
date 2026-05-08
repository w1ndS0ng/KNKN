const crypto = require('crypto');

let SECRET = process.env.AUTH_SECRET;
if (!SECRET && process.env.NODE_ENV !== 'production') {
  SECRET = crypto.randomBytes(32).toString('hex');
  console.warn(
    'AUTH_SECRET not set; generated a random value for single-instance development. Sessions will reset on restart.'
  );
}
if (!SECRET) {
  throw new Error('AUTH_SECRET is required. Please set it in environment variables.');
}

function base64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function sign(data) {
  return crypto
    .createHmac('sha256', SECRET)
    .update(data)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function createToken(payload, expiresInSeconds = 7 * 24 * 60 * 60) {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const body = base64url(JSON.stringify({ ...payload, exp }));
  const signature = sign(body);
  return `${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  if (sign(body) !== signature) return null;
  try {
    const normalized = body.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(Buffer.from(normalized, 'base64').toString('utf8'));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

module.exports = { createToken, verifyToken };
