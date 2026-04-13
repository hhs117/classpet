const express = require('express');
const { getDB } = require('../db');
const { authenticate } = require('../middleware/auth');
const { calculateLevel, MOOD_LABELS, LEVEL_STAGE_LABELS, getDailyEncouragement, getExpForNextLevel } = require('../middleware/petSystem');

const router = express.Router();
router.use(authenticate);

// GET /api/pets/:studentId
router.get('/:studentId', (req, res) => {
  const db = getDB();
  const { studentId } = req.params;

  // Access control
  if (req.user.role === 'student') {
    const self = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
    if (!self || self.id !== parseInt(studentId)) {
      return res.status(403).json({ error: '无权访问' });
    }
  }

  const pet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(studentId);
  if (!pet) return res.status(404).json({ error: '宠物不存在' });

  const today = new Date().toISOString().split('T')[0];
  const checkinToday = db.prepare('SELECT id FROM checkins WHERE student_id = ? AND date = ?').get(studentId, today);

  const expForNext = getExpForNextLevel(pet.level);
  const expForCurrent = pet.level > 1 ? [0, 100, 250, 450, 700, 1000, 1350, 1750][pet.level - 1] : 0;

  res.json({
    ...pet,
    mood_label: MOOD_LABELS[pet.mood] || '状态未知',
    stage_label: LEVEL_STAGE_LABELS[pet.level] || '未知阶段',
    encouragement: getDailyEncouragement(),
    has_checked_in_today: !!checkinToday,
    exp_for_current_level: expForCurrent,
    exp_for_next_level: expForNext === Infinity ? 9999 : expForNext,
    exp_progress_percent: expForNext === Infinity ? 100 : Math.min(100, Math.round(((pet.exp - expForCurrent) / (expForNext - expForCurrent)) * 100)),
  });
});

// POST /api/pets/checkin
router.post('/checkin', (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: '只有学生可以签到' });
  }

  const db = getDB();
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(req.user.id);
  if (!student) return res.status(404).json({ error: '学生资料不存在，请先加入班级' });

  const today = new Date().toISOString().split('T')[0];
  const existing = db.prepare('SELECT id FROM checkins WHERE student_id = ? AND date = ?').get(student.id, today);
  if (existing) return res.status(409).json({ error: '今天已经签到过了' });

  const reward_exp = 10;

  db.transaction(() => {
    db.prepare('INSERT INTO checkins (student_id, date, reward_exp) VALUES (?, ?, ?)').run(student.id, today, reward_exp);
    const pet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(student.id);
    if (pet) {
      const newExp = pet.exp + reward_exp;
      const newLevel = calculateLevel(newExp);
      db.prepare('UPDATE pets SET exp = ?, level = ?, mood = "happy" WHERE student_id = ?').run(newExp, newLevel, student.id);
    }
  })();

  const updatedPet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(student.id);
  res.json({ success: true, reward_exp, pet: updatedPet });
});

// POST /api/pets/interact
router.post('/interact', (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: '只有学生可以与宠物互动' });
  }

  const db = getDB();
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(req.user.id);
  if (!student) return res.status(404).json({ error: '学生资料不存在' });

  const INTERACTIONS = [
    '你摸了摸我，我好开心呀！',
    '谢谢你陪伴我，我会一直支持你的！',
    '一起加油吧，今天也要努力！',
    '你是最棒的主人！',
    '感受到了你的爱，心情变好了！',
    '嗯嗯～我在呢，一起加油！',
  ];

  const response = INTERACTIONS[Math.floor(Math.random() * INTERACTIONS.length)];
  res.json({ message: response });
});

module.exports = router;
