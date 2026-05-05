'use strict';
const express = require('express');
const router = express.Router();
const pool = require('../db');

// ─── POST /api/payments ───────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { student_id, amount, mode, payment_date } = req.body;

  // Basic validation
  if (!student_id || !amount || !mode || !payment_date) {
    return res.status(400).json({
      error: 'student_id, amount, mode, and payment_date are all required',
    });
  }

  const parsedAmount = parseInt(amount, 10);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ error: 'amount must be a positive integer' });
  }

  if (!['cash', 'online'].includes(mode)) {
    return res.status(400).json({ error: 'mode must be "cash" or "online"' });
  }

  try {
    // Fetch student + current total paid in a single query
    const studentResult = await pool.query(
      `SELECT
        s.id, s.total_annual_fee,
        COALESCE(SUM(p.amount), 0)::int AS total_paid
       FROM students s
       LEFT JOIN payments p ON p.student_id = s.id
       WHERE s.id = $1
       GROUP BY s.id`,
      [student_id]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const { total_annual_fee, total_paid } = studentResult.rows[0];

    // Reject if already fully paid
    if (total_paid >= total_annual_fee) {
      return res.status(400).json({
        error: 'This student\'s fee is already fully paid. No further payment is needed.',
      });
    }

    // Insert payment
    const insertResult = await pool.query(
      `INSERT INTO payments (student_id, amount, mode, payment_date)
       VALUES ($1, $2, $3, $4)
       RETURNING id, student_id, amount, mode, payment_date, recorded_at`,
      [student_id, parsedAmount, mode, payment_date]
    );

    res.status(201).json(insertResult.rows[0]);
  } catch (err) {
    console.error('POST /api/payments error:', err);
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

module.exports = router;
