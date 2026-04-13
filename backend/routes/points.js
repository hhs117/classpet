const express = require('express');
const { getDB } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');
const { calculateLevel, pointsToExp, getMoodFromPoints } = require('../middleware/petSystem');

const router = express.Router();
router.use(authenticate);

const BEHAVIOR_TAGS = [
  '作业完成', '课堂表现', '卫生值日', '迟到',
  '请假', '考试进步', '帮助同学', '创意表现',
  '体育表现', '其他'
];

// POST /api/points/add
router.post('/add', requireRole('teacher'), (req, res) => {
  const { student_id, delta, reason, behavior_tag } = req.body;
  if (!student_id || !delta || delta <= 0) {
    return res.status(400).json({ error: '参数无效：delta必须为正数' });
  }

  const db = getDB();
  const student = db.prepare('SELECT s.*, c.teacher_id FROM students s JOIN classes c ON c.id = s.class_id WHERE s.id = ?').get(student_id);
  if (!student || student.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '无权操作此学生' });
  }

  const newPoints = student.points + delta;
  const expGain = pointsToExp(delta);
  const pet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(student_id);
  const newPetExp = (pet?.exp || 0) + expGain;
  const newPetLevel = calculateLevel(newPetExp);
  const leveledUp = pet && newPetLevel > pet.level;

  const applyChanges = db.transaction(() => {
    db.prepare('UPDATE students SET points = ? WHERE id = ?').run(newPoints, student_id);

    if (pet) {
      db.prepare('UPDATE pets SET exp = ?, level = ?, mood = ? WHERE student_id = ?')
        .run(newPetExp, newPetLevel, getMoodFromPoints(delta), student_id);
    }

    db.prepare(`
      INSERT INTO point_logs (student_id, class_id, delta, reason, behavior_tag, type, created_by)
      VALUES (?, ?, ?, ?, ?, 'add', ?)
    `).run(student_id, student.class_id, delta, reason || behavior_tag || '加分', behavior_tag || null, req.user.id);

    // Update weekly snapshot
    const weekStart = getWeekStart();
    const snapshot = db.prepare('SELECT * FROM weekly_snapshots WHERE student_id = ? AND week_start = ?').get(student_id, weekStart);
    if (snapshot) {
      db.prepare('UPDATE weekly_snapshots SET points_gained = points_gained + ? WHERE id = ?').run(delta, snapshot.id);
    } else {
      db.prepare('INSERT INTO weekly_snapshots (student_id, class_id, week_start, points_gained) VALUES (?, ?, ?, ?)').run(student_id, student.class_id, weekStart, delta);
    }
  });

  applyChanges();

  const updatedStudent = db.prepare('SELECT * FROM students WHERE id = ?').get(student_id);
  const updatedPet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(student_id);

  res.json({
    student: updatedStudent,
    pet: updatedPet,
    leveledUp,
    expGained: expGain,
  });
});

// POST /api/points/deduct
router.post('/deduct', requireRole('teacher'), (req, res) => {
  const { student_id, delta, reason, behavior_tag } = req.body;
  if (!student_id || !delta || delta <= 0) {
    return res.status(400).json({ error: '参数无效：delta必须为正数' });
  }

  const db = getDB();
  const student = db.prepare('SELECT s.*, c.teacher_id FROM students s JOIN classes c ON c.id = s.class_id WHERE s.id = ?').get(student_id);
  if (!student || student.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '无权操作此学生' });
  }

  const newPoints = Math.max(0, student.points - delta);
  const pet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(student_id);

  db.transaction(() => {
    db.prepare('UPDATE students SET points = ? WHERE id = ?').run(newPoints, student_id);
    if (pet) {
      db.prepare('UPDATE pets SET mood = ? WHERE student_id = ?').run(getMoodFromPoints(-delta), student_id);
    }
    db.prepare(`
      INSERT INTO point_logs (student_id, class_id, delta, reason, behavior_tag, type, created_by)
      VALUES (?, ?, ?, ?, ?, 'deduct', ?)
    `).run(student_id, student.class_id, -delta, reason || behavior_tag || '扣分', behavior_tag || null, req.user.id);
  })();

  const updatedStudent = db.prepare('SELECT * FROM students WHERE id = ?').get(student_id);
  const updatedPet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(student_id);

  res.json({ student: updatedStudent, pet: updatedPet });
});

// GET /api/points/logs/:studentId
router.get('/logs/:studentId', (req, res) => {
  const db = getDB();
  const { studentId } = req.params;
  const { limit = 50, offset = 0, type } = req.query;

  // Access control
  if (req.user.role === 'student') {
    const self = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
    if (!self || self.id !== parseInt(studentId)) {
      return res.status(403).json({ error: '无权访问' });
    }
  } else {
    const student = db.prepare('SELECT s.*, c.teacher_id FROM students s JOIN classes c ON c.id = s.class_id WHERE s.id = ?').get(studentId);
    if (!student || student.teacher_id !== req.user.id) {
      return res.status(403).json({ error: '无权访问' });
    }
  }

  const whereType = type ? `AND pl.type = '${type}'` : '';
  const logs = db.prepare(`
    SELECT pl.*, u.name as created_by_name
    FROM point_logs pl
    LEFT JOIN users u ON u.id = pl.created_by
    WHERE pl.student_id = ? ${whereType}
    ORDER BY pl.created_at DESC
    LIMIT ? OFFSET ?
  `).all(studentId, parseInt(limit), parseInt(offset));

  res.json(logs);
});

// GET /api/points/behavior-tags
router.get('/behavior-tags', (req, res) => {
  res.json(BEHAVIOR_TAGS);
});

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

module.exports = router;
