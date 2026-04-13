require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { ensureInit } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? true : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString().slice(11,19)} ${req.method} ${req.path}`);
    next();
  });
}

const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(FRONTEND_DIST));
}

ensureInit().then(() => {
  const authRoutes = require('./routes/auth');
  const classRoutes = require('./routes/classes');
  const studentRoutes = require('./routes/students');
  const pointRoutes = require('./routes/points');
  const petRoutes = require('./routes/pets');
  const rankingRoutes = require('./routes/rankings');

  app.use('/api/auth', authRoutes);
  app.use('/api/classes', classRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/points', pointRoutes);
  app.use('/api/pets', petRoutes);
  app.use('/api/rankings', rankingRoutes);

  app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

  if (process.env.NODE_ENV === 'production') {
    app.get('*', (req, res) => {
      res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
    });
  }

  app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({ error: '服务器内部错误' });
  });

  app.listen(PORT, () => {
    console.log(`\n🚀 ClassPet running at http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}\n`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
