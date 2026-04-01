const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication
router.use(authMiddleware);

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

// ===== Dashboard Stats =====
router.get('/stats', (_req, res) => {
  const totalServices = db.prepare('SELECT COUNT(*) as cnt FROM services').get().cnt;
  const totalProjects = db.prepare('SELECT COUNT(*) as cnt FROM projects').get().cnt;
  const totalTestimonials = db.prepare('SELECT COUNT(*) as cnt FROM testimonials').get().cnt;
  const totalFaqs = db.prepare('SELECT COUNT(*) as cnt FROM faqs').get().cnt;
  const totalTeamMembers = db.prepare('SELECT COUNT(*) as cnt FROM team_members').get().cnt;
  const totalCaseStudies = db.prepare('SELECT COUNT(*) as cnt FROM case_studies').get().cnt;
  const totalMessages = db.prepare('SELECT COUNT(*) as cnt FROM contact_messages').get().cnt;
  const unreadMessages = db.prepare('SELECT COUNT(*) as cnt FROM contact_messages WHERE read = 0').get().cnt;

  res.json({
    totalServices,
    totalProjects,
    totalTestimonials,
    totalFaqs,
    totalTeamMembers,
    totalCaseStudies,
    totalMessages,
    unreadMessages,
  });
});

// ===== Generic CRUD helper =====
function createCrudRoutes(tableName, columns, path) {
  // GET all
  router.get(path, (_req, res) => {
    const rows = db.prepare(`SELECT * FROM ${tableName}`).all();
    res.json(mapRows(rows));
  });

  // POST create
  router.post(path, (req, res) => {
    const values = columns.map((col) => {
      const camelKey = col.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
      let val = req.body[camelKey] !== undefined ? req.body[camelKey] : (req.body[col] !== undefined ? req.body[col] : null);
      // Convert booleans to integers for SQLite
      if (typeof val === 'boolean') val = val ? 1 : 0;
      return val;
    });
    const placeholders = columns.map(() => '?').join(', ');
    const colNames = columns.join(', ');
    const result = db.prepare(`INSERT INTO ${tableName} (${colNames}) VALUES (${placeholders})`).run(...values);
    const created = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(result.lastInsertRowid);
    res.json(toBool(created));
  });

  // PUT update
  router.put(`${path}/:id`, (req, res) => {
    const { id } = req.params;
    const existing = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Not found' });
    }
    const setClauses = columns.map((col) => `${col} = ?`).join(', ');
    const values = columns.map((col) => {
      const camelKey = col.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
      let val = req.body[camelKey] !== undefined ? req.body[camelKey] : (req.body[col] !== undefined ? req.body[col] : null);
      if (typeof val === 'boolean') val = val ? 1 : 0;
      return val;
    });
    db.prepare(`UPDATE ${tableName} SET ${setClauses} WHERE id = ?`).run(...values, id);
    const updated = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(id);
    res.json(toBool(updated));
  });

  // DELETE
  router.delete(`${path}/:id`, (req, res) => {
    db.prepare(`DELETE FROM ${tableName} WHERE id = ?`).run(req.params.id);
    res.json({ deleted: true });
  });
}

// ===== Services CRUD =====
createCrudRoutes('services', ['title', 'description', 'icon', 'variant', 'chips', 'sort_order', 'active'], '/services');

// ===== Projects CRUD =====
createCrudRoutes('projects', ['title', 'description', 'category', 'chips', 'emoji', 'sort_order', 'active'], '/projects');

// ===== Case Studies CRUD =====
createCrudRoutes('case_studies', ['title', 'description', 'sector', 'gradient', 'emoji', 'metrics', 'sort_order', 'active'], '/case-studies');

// ===== Testimonials CRUD =====
createCrudRoutes('testimonials', ['text', 'name', 'role', 'featured', 'sort_order', 'active'], '/testimonials');

// ===== FAQs CRUD =====
createCrudRoutes('faqs', ['question', 'answer', 'sort_order', 'active'], '/faqs');

// ===== Team Members CRUD =====
createCrudRoutes('team_members', ['name', 'role', 'bio', 'image_url', 'sort_order', 'active'], '/team');

// ===== Tech Stack CRUD =====
createCrudRoutes('tech_stacks', ['label', 'items', 'sort_order', 'active'], '/tech-stack');

// ===== Hire Talents CRUD =====
createCrudRoutes('hire_talents', ['title', 'description', 'icon', 'chips', 'rate', 'sort_order', 'active'], '/hire-talents');

// ===== Contact Messages =====
router.get('/messages', (_req, res) => {
  const rows = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  res.json(mapRows(rows));
});

router.get('/messages/unread', (_req, res) => {
  const rows = db.prepare('SELECT * FROM contact_messages WHERE read = 0 ORDER BY created_at DESC').all();
  res.json(mapRows(rows));
});

router.put('/messages/:id/read', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Not found' });
  }
  db.prepare('UPDATE contact_messages SET read = 1 WHERE id = ?').run(id);
  res.json({ success: true });
});

router.delete('/messages/:id', (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// ===== Site Settings =====
router.get('/settings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM site_settings').all();
  res.json(mapRows(rows));
});

router.put('/settings/:key', (req, res) => {
  const { key } = req.params;
  const { value } = req.body;
  let existing = db.prepare('SELECT * FROM site_settings WHERE setting_key = ?').get(key);
  if (existing) {
    db.prepare('UPDATE site_settings SET setting_value = ? WHERE setting_key = ?').run(value, key);
  } else {
    db.prepare('INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)').run(key, value);
  }
  const updated = db.prepare('SELECT * FROM site_settings WHERE setting_key = ?').get(key);
  res.json(toBool(updated));
});

module.exports = router;
