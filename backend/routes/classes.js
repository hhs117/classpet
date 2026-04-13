const express = require('express');
const { nanoid } = require('nanoid');
const { getDB } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET /api/classes - teacher gets their classes
router.get('/', requireRole('teacher'), (req, res) => {
  const db = getDB();
  const classes = db.prepare(`
    SELECT c.*, 
      COUNT(DISTINCT s.id) as student_count,
      COALESCE(AVG(s.points), 0) as avg_points,
      COALESCE(SUM(s.points), 0) as total_points
    FROM classes c
    LEFT JOIN students s ON s.class_id = c.id
    WHERE c.teacher_id = ?
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `).all(req.user.id);

  res.json(classes);
});

// POST /api/classes
router.post('/', requireRole('teacher'), (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: '班级名称不能为空' });

  const db = getDB();
  const invite_code = nanoid(6).toUpperCase();

  const result = db.prepare(
    'INSERT INTO classes (name, description, invite_code, teacher_id) VALUES (?, ?, ?, ?)'
  ).run(name, description || '', invite_code, req.user.id);

  const cls = db.prepare('SELECT * FROM classes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(cls);
});

// GET /api/classes/:id
router.get('/:id', (req, res) => {
  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE id = ?').get(req.params.id);
  if (!cls) return res.status(404).json({ error: '班级不存在' });

  if (req.user.role === 'teacher' && cls.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '无权访问此班级' });
  }

  const students = db.prepare(`
    SELECT s.*, p.pet_type, p.pet_name, p.level as pet_level, p.mood
    FROM students s
    LEFT JOIN pets p ON p.student_id = s.id
    WHERE s.class_id = ?
    ORDER BY s.points DESC
  `).all(cls.id);

  res.json({ ...cls, students });
});

// PUT /api/classes/:id
router.put('/:id', requireRole('teacher'), (req, res) => {
  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').get(req.params.id, req.user.id);
  if (!cls) return res.status(404).json({ error: '班级不存在或无权操作' });

  const { name, description } = req.body;
  db.prepare('UPDATE classes SET name = ?, description = ? WHERE id = ?')
    .run(name || cls.name, description ?? cls.description, cls.id);

  const updated = db.prepare('SELECT * FROM classes WHERE id = ?').get(cls.id);
  res.json(updated);
});

// DELETE /api/classes/:id
router.delete('/:id', requireRole('teacher'), (req, res) => {
  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').get(req.params.id, req.user.id);
  if (!cls) return res.status(404).json({ error: '班级不存在或无权操作' });

  db.prepare('DELETE FROM classes WHERE id = ?').run(cls.id);
  res.json({ success: true });
});

// POST /api/classes/:id/regenerate-code
router.post('/:id/regenerate-code', requireRole('teacher'), (req, res) => {
  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').get(req.params.id, req.user.id);
  if (!cls) return res.status(404).json({ error: '班级不存在或无权操作' });

  const new_code = nanoid(6).toUpperCase();
  db.prepare('UPDATE classes SET invite_code = ? WHERE id = ?').run(new_code, cls.id);
  res.json({ invite_code: new_code });
});

// GET /api/classes/:id/stats
router.get('/:id/stats', requireRole('teacher'), (req, res) => {
  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').get(req.params.id, req.user.id);
  if (!cls) return res.status(404).json({ error: '班级不存在或无权操作' });

  const stats = db.prepare(`
    SELECT 
      COUNT(s.id) as total_students,
      COALESCE(AVG(s.points), 0) as avg_points,
      COALESCE(MAX(s.points), 0) as max_points,
      COALESCE(MIN(s.points), 0) as min_points,
      COALESCE(SUM(s.points), 0) as total_points,
      COALESCE(AVG(p.level), 1) as avg_pet_level
    FROM students s
    LEFT JOIN pets p ON p.student_id = s.id
    WHERE s.class_id = ?
  `).get(cls.id);

  // Top 5 students
  const top5 = db.prepare(`
    SELECT s.display_name, s.points, s.level, p.pet_type, p.pet_name, p.level as pet_level
    FROM students s
    LEFT JOIN pets p ON p.student_id = s.id
    WHERE s.class_id = ?
    ORDER BY s.points DESC
    LIMIT 5
  `).all(cls.id);

  // Weekly trend (last 7 days)
  const weeklyTrend = db.prepare(`
    SELECT DATE(created_at) as date, SUM(CASE WHEN delta > 0 THEN delta ELSE 0 END) as gained,
           SUM(CASE WHEN delta < 0 THEN ABS(delta) ELSE 0 END) as lost
    FROM point_logs
    WHERE class_id = ? AND created_at >= DATE('now', '-7 days')
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `).all(cls.id);

  res.json({ stats, top5, weeklyTrend });
});

module.exports = router;
