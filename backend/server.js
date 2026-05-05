'use strict';
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const studentsRouter = require('./routes/students');
const paymentsRouter = require('./routes/payments');
const dashboardRouter = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── API Routes ───────────────────────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Tuition Fee Manager API is running ✅',
    endpoints: [
      'GET  /api/students',
      'POST /api/students',
      'GET  /api/students/:id',
      'GET  /api/payments',
      'POST /api/payments',
      'GET  /api/dashboard',
    ],
  });
});

app.use('/api/students', studentsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/dashboard', dashboardRouter);

// ─── Serve Vite build output (production) ────────────────────────────────────
// Run `npm run build` in the project root first to generate dist/
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));

// SPA catch-all: any non-API route serves index.html so React Router works
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Tuition Fee Manager API running at http://localhost:${PORT}`);
  console.log(`   API base: http://localhost:${PORT}/api`);
});
