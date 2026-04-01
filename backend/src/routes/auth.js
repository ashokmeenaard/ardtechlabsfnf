const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { generateToken, validateToken, getEmailFromToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = generateToken(user.email, user.role);
  res.json({ token, email: user.email, name: user.name, role: user.role });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing authorization header' });
  }

  const token = authHeader.substring(7);
  if (!validateToken(token)) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  const email = getEmailFromToken(token);
  const user = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(email);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }

  res.json({ email: user.email, name: user.name, role: user.role });
});

module.exports = router;
