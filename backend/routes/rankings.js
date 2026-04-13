const express = require('express');
const { getDB } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

function getClassId(req, db) {
  const { class_id } = req.query;
  if (class_id) return class_id;
  if (req.user.role === 'student') {
    const student = db.prepare('SELECT class_id FROM students WHERE user_id = ?').get(req.user.id);
    return student?.class_id;
  }
  return null;
}

// GET /api/rankings/points?class_id=x
router.get('/points', (req, res) => {
  const db = getDB();
  const class_id = getClassId(req, db);
  if (!class_id) return res.status(400).json({ error: '需要班级ID' });

  const rankings = db.prepare(`
    SELECT s.id, s.display_name, s.student_no, s.points, s.level,
           p.pet_type, p.pet_name, p.level as pet_level, p.mood,
           ROW_NUMBER() OVER (ORDER BY s.points DESC) as rank
    FROM students s
    LEFT JOIN pets p ON p.student_id = s.id
    WHERE s.class_id = ?
    ORDER BY s.points DESC
    LIMIT 50
  `).all(class_id);

  res.json(rankings);
});

// GET /api/rankings/level?class_id=x
router.get('/level', (req, res) => {
  const db = getDB();
  const class_id = getClassId(req, db);
  if (!class_id) return res.status(400).json({ error: '需要班级ID' });

  const rankings = db.prepare(`
    SELECT s.id, s.display_name, s.student_no, s.points,
           p.pet_type, p.pet_name, p.level as pet_level, p.exp as pet_exp, p.mood,
           ROW_NUMBER() OVER (ORDER BY p.level DESC, p.exp DESC) as rank
    FROM students s
    LEFT JOIN pets p ON p.student_id = s.id
    WHERE s.class_id = ?
    ORDER BY p.level DESC, p.exp DESC
    LIMIT 50
  `).all(class_id);

  res.json(rankings);
});

// GET /api/rankings/progress?class_id=x
router.get('/progress', (req, res) => {
  const db = getDB();
  const class_id = getClassId(req, db);
  if (!class_id) return res.status(400).json({ error: '需要班级ID' });

  const weekStart = getWeekStart();
  const rankings = db.prepare(`
    SELECT s.id, s.display_name, s.student_no, s.points,
           p.pet_type, p.pet_name, p.level as pet_level,
           COALESCE(ws.points_gained, 0) as weekly_points,
           ROW_NUMBER() OVER (ORDER BY COALESCE(ws.points_gained, 0) DESC) as rank
    FROM students s
    LEFT JOIN pets p ON p.student_id = s.id
    LEFT JOIN weekly_snapshots ws ON ws.student_id = s.id AND ws.week_start = ?
    WHERE s.class_id = ?
    ORDER BY weekly_points DESC
    LIMIT 50
  `).all(weekStart, class_id);

  res.json(rankings);
});

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

module.exports = router;
