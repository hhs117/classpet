const express = require('express');
const { getDB } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');
const { PET_TYPES } = require('../middleware/petSystem');

const router = express.Router();
router.use(authenticate);

// GET /api/students?class_id=xxx
router.get('/', requireRole('teacher'), (req, res) => {
  const { class_id } = req.query;
  const db = getDB();

  // Verify teacher owns the class
  if (class_id) {
    const cls = db.prepare('SELECT id FROM classes WHERE id = ? AND teacher_id = ?').get(class_id, req.user.id);
    if (!cls) return res.status(403).json({ error: '无权访问此班级' });
  }

  const query = class_id
    ? `SELECT s.*, p.pet_type, p.pet_name, p.level as pet_level, p.mood, p.exp as pet_exp
       FROM students s LEFT JOIN pets p ON p.student_id = s.id
       WHERE s.class_id = ? ORDER BY s.points DESC`
    : `SELECT s.*, p.pet_type, p.pet_name, p.level as pet_level, p.mood, p.exp as pet_exp,
       c.name as class_name
       FROM students s 
       LEFT JOIN pets p ON p.student_id = s.id
       LEFT JOIN classes c ON c.id = s.class_id
       WHERE c.teacher_id = ? ORDER BY s.points DESC`;

  const students = db.prepare(query).all(class_id || req.user.id);
  res.json(students);
});

// POST /api/students (teacher manually adds student)
router.post('/', requireRole('teacher'), (req, res) => {
  const { class_id, display_name, student_no, pet_type } = req.body;
  if (!class_id || !display_name) {
    return res.status(400).json({ error: '班级ID和学生姓名不能为空' });
  }

  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').get(class_id, req.user.id);
  if (!cls) return res.status(403).json({ error: '无权操作此班级' });

  // Create a placeholder user account for teacher-added students
  const placeholder_email = `student_${Date.now()}_${Math.random().toString(36).slice(2)}@classpet.local`;
  const bcrypt = require('bcryptjs');
  const password_hash = bcrypt.hashSync('changeme123', 10);

  const userResult = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, "student")'
  ).run(display_name, placeholder_email, password_hash);

  const studentResult = db.prepare(
    'INSERT INTO students (user_id, class_id, student_no, display_name) VALUES (?, ?, ?, ?)'
  ).run(userResult.lastInsertRowid, class_id, student_no || '', display_name);

  const studentId = studentResult.lastInsertRowid;
  const validPetTypes = PET_TYPES.map(p => p.type);
  const selectedPet = validPetTypes.includes(pet_type) ? pet_type : 'cat';

  db.prepare(
    'INSERT INTO pets (student_id, pet_type, pet_name, level, exp, mood) VALUES (?, ?, ?, 1, 0, "happy")'
  ).run(studentId, selectedPet, `${display_name}的小宠物`);

  const student = db.prepare(`
    SELECT s.*, p.pet_type, p.pet_name, p.level as pet_level, p.mood
    FROM students s LEFT JOIN pets p ON p.student_id = s.id WHERE s.id = ?
  `).get(studentId);

  res.status(201).json(student);
});

// POST /api/students/batch - batch add students
router.post('/batch', requireRole('teacher'), (req, res) => {
  const { class_id, students } = req.body;
  if (!class_id || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ error: '参数错误' });
  }

  const db = getDB();
  const cls = db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').get(class_id, req.user.id);
  if (!cls) return res.status(403).json({ error: '无权操作此班级' });

  const bcrypt = require('bcryptjs');
  const petTypes = ['cat', 'dog', 'bear', 'penguin', 'dino', 'sheep', 'frog', 'hamster'];
  const results = [];

  const insertMany = db.transaction((studentList) => {
    for (const s of studentList) {
      if (!s.display_name) continue;
      const email = `student_${Date.now()}_${Math.random().toString(36).slice(2)}@classpet.local`;
      const password_hash = bcrypt.hashSync('changeme123', 10);
      const userResult = db.prepare(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, "student")'
      ).run(s.display_name, email, password_hash);

      const studentResult = db.prepare(
        'INSERT INTO students (user_id, class_id, student_no, display_name) VALUES (?, ?, ?, ?)'
      ).run(userResult.lastInsertRowid, class_id, s.student_no || '', s.display_name);

      const studentId = studentResult.lastInsertRowid;
      const pet = petTypes[Math.floor(Math.random() * petTypes.length)];
      db.prepare(
        'INSERT INTO pets (student_id, pet_type, pet_name, level, exp, mood) VALUES (?, ?, ?, 1, 0, "happy")'
      ).run(studentId, pet, `${s.display_name}的小宠物`);

      results.push(studentId);
    }
  });

  insertMany(students);
  res.status(201).json({ created: results.length, ids: results });
});

// GET /api/students/:id
router.get('/:id', (req, res) => {
  const db = getDB();
  const student = db.prepare(`
    SELECT s.*, p.id as pet_id, p.pet_type, p.pet_name, p.level as pet_level, 
           p.mood, p.exp as pet_exp, c.name as class_name
    FROM students s 
    LEFT JOIN pets p ON p.student_id = s.id
    LEFT JOIN classes c ON c.id = s.class_id
    WHERE s.id = ?
  `).get(req.params.id);

  if (!student) return res.status(404).json({ error: '学生不存在' });

  // Access control: teacher must own class, student can only view own data
  if (req.user.role === 'student') {
    const selfStudent = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
    if (!selfStudent || selfStudent.id !== student.id) {
      return res.status(403).json({ error: '无权访问' });
    }
  } else {
    const cls = db.prepare('SELECT teacher_id FROM classes WHERE id = ?').get(student.class_id);
    if (!cls || cls.teacher_id !== req.user.id) {
      return res.status(403).json({ error: '无权访问' });
    }
  }

  res.json(student);
});

// PUT /api/students/:id
router.put('/:id', requireRole('teacher'), (req, res) => {
  const db = getDB();
  const student = db.prepare('SELECT s.*, c.teacher_id FROM students s JOIN classes c ON c.id = s.class_id WHERE s.id = ?').get(req.params.id);
  if (!student || student.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '学生不存在或无权操作' });
  }

  const { display_name, student_no, pet_type, pet_name } = req.body;
  db.prepare('UPDATE students SET display_name = ?, student_no = ? WHERE id = ?')
    .run(display_name || student.display_name, student_no ?? student.student_no, student.id);

  if (pet_type || pet_name) {
    const validPetTypes = PET_TYPES.map(p => p.type);
    const updatePet = db.prepare('UPDATE pets SET pet_type = ?, pet_name = ? WHERE student_id = ?');
    const pet = db.prepare('SELECT * FROM pets WHERE student_id = ?').get(student.id);
    if (pet) {
      updatePet.run(
        validPetTypes.includes(pet_type) ? pet_type : pet.pet_type,
        pet_name || pet.pet_name,
        student.id
      );
    }
  }

  const updated = db.prepare(`
    SELECT s.*, p.pet_type, p.pet_name, p.level as pet_level, p.mood
    FROM students s LEFT JOIN pets p ON p.student_id = s.id WHERE s.id = ?
  `).get(student.id);

  res.json(updated);
});

// DELETE /api/students/:id
router.delete('/:id', requireRole('teacher'), (req, res) => {
  const db = getDB();
  const student = db.prepare('SELECT s.*, c.teacher_id FROM students s JOIN classes c ON c.id = s.class_id WHERE s.id = ?').get(req.params.id);
  if (!student || student.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '学生不存在或无权操作' });
  }
  db.prepare('DELETE FROM students WHERE id = ?').run(student.id);
  res.json({ success: true });
});

// GET /api/students/:id/profile (student self-view)
router.get('/:id/profile', authenticate, (req, res) => {
  const db = getDB();
  const selfStudent = db.prepare('SELECT * FROM students WHERE user_id = ?').get(req.user.id);
  if (!selfStudent || selfStudent.id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: '无权访问' });
  }

  const student = db.prepare(`
    SELECT s.*, p.id as pet_id, p.pet_type, p.pet_name, p.level as pet_level, 
           p.mood, p.exp as pet_exp, c.name as class_name, c.id as class_id
    FROM students s 
    LEFT JOIN pets p ON p.student_id = s.id
    LEFT JOIN classes c ON c.id = s.class_id
    WHERE s.id = ?
  `).get(selfStudent.id);

  res.json(student);
});

module.exports = router;
