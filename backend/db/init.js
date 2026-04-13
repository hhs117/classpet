const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'classpet.db');

let db = null;

function saveDB() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function initDB() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON;');

  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at DATETIME DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      invite_code TEXT UNIQUE NOT NULL,
      teacher_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      class_id INTEGER NOT NULL,
      student_no TEXT DEFAULT '',
      display_name TEXT NOT NULL,
      points INTEGER DEFAULT 0,
      exp INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS pets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL UNIQUE,
      pet_type TEXT NOT NULL DEFAULT 'cat',
      pet_name TEXT NOT NULL DEFAULT '小可爱',
      level INTEGER DEFAULT 1,
      exp INTEGER DEFAULT 0,
      mood TEXT DEFAULT 'happy',
      created_at DATETIME DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS point_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      class_id INTEGER NOT NULL,
      delta INTEGER NOT NULL,
      reason TEXT NOT NULL,
      behavior_tag TEXT,
      type TEXT NOT NULL,
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      reward_exp INTEGER DEFAULT 10,
      created_at DATETIME DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS weekly_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      class_id INTEGER NOT NULL,
      week_start TEXT NOT NULL,
      points_gained INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now'))
    )`,
  ];

  for (const t of tables) db.run(t);

  try { db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_checkins ON checkins(student_id, date)'); } catch {}
  try { db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_weekly ON weekly_snapshots(student_id, week_start)'); } catch {}

  saveDB();
  console.log('✅ Database ready:', DB_PATH);
  return db;
}

function getDB() {
  if (!db) throw new Error('DB not initialized');
  return db;
}

module.exports = { initDB, getDB, saveDB, DB_PATH };
