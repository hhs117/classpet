const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDB } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: '请填写所有必填字段' });
  }
  if (!['teacher', 'student'].includes(role)) {
    return res.status(400).json({ error: '角色无效' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: '密码至少6位' });
  }

  const db = getDB();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: '该邮箱已注册' });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const result = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run(name, email, password_hash, role);

  const token = jwt.sign(
    { id: result.lastInsertRowid, name, email, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.status(201).json({
    token,
    user: { id: result.lastInsertRowid, name, email, role },
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: '请输入邮箱和密码' });
  }

  const db = getDB();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(401).json({ error: '邮箱或密码不正确' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: '邮箱或密码不正确' });
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const db = getDB();
  const user = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });

  // If student, attach student profile
  if (user.role === 'student') {
    const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(user.id);
    return res.json({ ...user, studentProfile: student || null });
  }

  res.json(user);
});

// POST /api/auth/join-class (student joins via invite code)
router.post('/join-class', authenticate, (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: '只有学生可以加入班级' });
  }

  const { invite_code, display_name, student_no } = req.body;
  if (!invite_code) return res.status(400).json({ error: '请输入邀请码' });

  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE invite_code = ?').get(invite_code);
  if (!cls) return res.status(404).json({ error: '邀请码无效或班级不存在' });

  // Check if already in a class
  const existing = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  if (existing) return res.status(409).json({ error: '你已经加入了一个班级' });

  const name = display_name || req.user.name;

  const result = db.prepare(
    'INSERT INTO students (user_id, class_id, student_no, display_name, points, exp, level) VALUES (?, ?, ?, ?, 0, 0, 1)'
  ).run(req.user.id, cls.id, student_no || '', name);

  const studentId = result.lastInsertRowid;

  // Create default pet
  const petTypes = ['cat', 'dog', 'bear', 'penguin', 'dino', 'sheep', 'frog', 'hamster'];
  const randomPet = petTypes[Math.floor(Math.random() * petTypes.length)];
  db.prepare(
    'INSERT INTO pets (student_id, pet_type, pet_name, level, exp, mood) VALUES (?, ?, ?, 1, 0, "happy")'
  ).run(studentId, randomPet, `我的${name}的小宠物`);

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  const pet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(studentId);

  res.status(201).json({ student, pet, class: cls });
});

module.exports = router;
