const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'senzeleni-jwt-demo-secret';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const attempt = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), attempt);
}

function signToken(analystId) {
  return jwt.sign({ role: 'analyst', analystId }, JWT_SECRET, { expiresIn: '2h' });
}

function requireAnalyst(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.role !== 'analyst') throw new Error('wrong role');
    req.analyst = payload;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Analyst login required' });
  }
}

module.exports = { hashPassword, verifyPassword, signToken, requireAnalyst };