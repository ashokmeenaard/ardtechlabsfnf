const express = require('express');
const db = require('../db');

const router = express.Router();

// Helper: convert SQLite integer booleans to JS booleans in response
function toBool(row) {
  if (!row) return row;
  const out = { ...row };
  if ('active' in out) out.active = !!out.active;
  if ('featured' in out) out.featured = !!out.featured;
  if ('read' in out) out.read = !!out.read;
  // Map snake_case to camelCase for frontend compatibility
  if ('sort_order' in out) { out.sortOrder = out.sort_order; delete out.sort_order; }
  if ('first_name' in out) { out.firstName = out.first_name; delete out.first_name; }
  if ('last_name' in out) { out.lastName = out.last_name; delete out.last_name; }
  if ('created_at' in out) { out.createdAt = out.created_at; delete out.created_at; }
  if ('image_url' in out) { out.imageUrl = out.image_url; delete out.image_url; }
  if ('setting_key' in out) { out.settingKey = out.setting_key; delete out.setting_key; }
  if ('setting_value' in out) { out.settingValue = out.setting_value; delete out.setting_value; }
  return out;
}

function mapRows(rows) {
  return rows.map(toBool);
}

// GET /api/public/services
router.get('/services', (_req, res) => {
  const rows = db.prepare('SELECT * FROM services WHERE active = 1 ORDER BY sort_order ASC').all();
  res.json(mapRows(rows));
});

// GET /api/public/projects?category=web
router.get('/projects', (req, res) => {
  const { category } = req.query;
  let rows;
  if (category && category !== 'all') {
    rows = db.prepare('SELECT * FROM projects WHERE active = 1 AND category = ? ORDER BY sort_order ASC').all(category);
  } else {
    rows = db.prepare('SELECT * FROM projects WHERE active = 1 ORDER BY sort_order ASC').all();
  }
  res.json(mapRows(rows));
});

// GET /api/public/case-studies
router.get('/case-studies', (_req, res) => {
  const rows = db.prepare('SELECT * FROM case_studies WHERE active = 1 ORDER BY sort_order ASC').all();
  res.json(mapRows(rows));
});

// GET /api/public/testimonials
router.get('/testimonials', (_req, res) => {
  const rows = db.prepare('SELECT * FROM testimonials WHERE active = 1 ORDER BY sort_order ASC').all();
  res.json(mapRows(rows));
});

// GET /api/public/faqs
router.get('/faqs', (_req, res) => {
  const rows = db.prepare('SELECT * FROM faqs WHERE active = 1 ORDER BY sort_order ASC').all();
  res.json(mapRows(rows));
});

// GET /api/public/team
router.get('/team', (_req, res) => {
  const rows = db.prepare('SELECT * FROM team_members WHERE active = 1 ORDER BY sort_order ASC').all();
  res.json(mapRows(rows));
});

// GET /api/public/tech-stack
router.get('/tech-stack', (_req, res) => {
  const rows = db.prepare('SELECT * FROM tech_stacks WHERE active = 1 ORDER BY sort_order ASC').all();
  res.json(mapRows(rows));
});

// GET /api/public/hire-talents
router.get('/hire-talents', (_req, res) => {
  const rows = db.prepare('SELECT * FROM hire_talents WHERE active = 1 ORDER BY sort_order ASC').all();
  res.json(mapRows(rows));
});

// POST /api/public/contact
router.post('/contact', (req, res) => {
  const { firstName, lastName, email, phone, company, service, budget, message } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  db.prepare(
    `INSERT INTO contact_messages (first_name, last_name, email, phone, company, service, budget, message, read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, datetime('now'))`
  ).run(firstName || null, lastName || null, email, phone || null, company || null, service || null, budget || null, message || null);
  res.json({ success: true, message: 'Message sent successfully' });
});

// GET /api/public/settings/:key
router.get('/settings/:key', (req, res) => {
  const row = db.prepare('SELECT * FROM site_settings WHERE setting_key = ?').get(req.params.key);
  if (!row) {
    return res.status(404).json({ error: 'Setting not found' });
  }
  res.json({ key: row.setting_key, value: row.setting_value });
});

module.exports = router;
