const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'ardtechlabs-secret-key-change-in-production-minimum-256-bits-long-key';

function generateToken(email, role) {
  const expirationMs = parseInt(process.env.JWT_EXPIRATION_MS || '86400000', 10);
  return jwt.sign({ sub: email, role }, JWT_SECRET, {
    expiresIn: Math.floor(expirationMs / 1000),
  });
}

function validateToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function getEmailFromToken(token) {
  const decoded = validateToken(token);
  return decoded ? decoded.sub : null;
}

/**
 * Express middleware that protects routes requiring authentication.
 * Extracts Bearer token from Authorization header, validates it,
 * and attaches user info to req.user.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization header' });
  }

  const token = authHeader.substring(7);
  const decoded = validateToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.user = { email: decoded.sub, role: decoded.role };
  next();
}

module.exports = { generateToken, validateToken, getEmailFromToken, authMiddleware };
