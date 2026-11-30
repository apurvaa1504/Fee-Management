'use strict';
const express = require('express');
const router = express.Router();
const pool = require('../db');
const {
  normalizeJoiningMonth,
  normalizeEndingMonth,
  isValidMonthRange,
  getApplicableMonthCount,
  calculateTotalAnnualFee,
  buildMonthBreakdown,
  deriveStatus,
} = require('../feeUtils');

// ─── GET /api/students ────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        s.id,
        s.name,
        s.standard,
        s.monthly_fee,
        s.total_annual_fee,
        s.academic_year,
        s.joining_month,
        s.ending_month,
        COALESCE(SUM(p.amount), 0)::int AS total_paid
      FROM students s
      LEFT JOIN payments p ON p.student_id = s.id
      GROUP BY s.id
      ORDER BY s.standard, s.name
    `);

    const students = rows.map((s) => {
      const joining_month = normalizeJoiningMonth(s.joining_month) || 'June';
      const ending_month = normalizeEndingMonth(s.ending_month) || 'March';
      const applicable_months = getApplicableMonthCount(joining_month, ending_month);
      const total_paid = s.total_paid;
      const balance = s.total_annual_fee - total_paid;
      return {
        id: s.id,
        name: s.name,
        standard: s.standard,
        monthly_fee: s.monthly_fee,
        total_annual_fee: s.total_annual_fee,
        academic_year: s.academic_year,
        joining_month,
        ending_month,
        applicable_months,
        total_paid,
        balance,
        status: deriveStatus(total_paid, s.total_annual_fee, s.monthly_fee, joining_month, ending_month),
      };
    });

    res.json(students);
  } catch (err) {
    console.error('GET /api/students error:', err);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// ─── GET /api/students/:id/ledger ─────────────────────────────────────────────
router.get('/:id/ledger', async (req, res) => {
  const studentId = parseInt(req.params.id, 10);
  if (isNaN(studentId)) return res.status(400).json({ error: 'Invalid student id' });

  try {
    // Student row
    const studentResult = await pool.query(
      `SELECT
        s.id, s.name, s.standard, s.monthly_fee, s.total_annual_fee, s.academic_year, s.joining_month, s.ending_month,
        COALESCE(SUM(p.amount), 0)::int AS total_paid
       FROM students s
       LEFT JOIN payments p ON p.student_id = s.id
       WHERE s.id = $1
       GROUP BY s.id`,
      [studentId]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const s = studentResult.rows[0];
    const joining_month = normalizeJoiningMonth(s.joining_month) || 'June';
    const ending_month = normalizeEndingMonth(s.ending_month) || 'March';
    const applicable_months = getApplicableMonthCount(joining_month, ending_month);
    const total_paid = s.total_paid;
    const balance = s.total_annual_fee - total_paid;

    const student = {
      id: s.id,
      name: s.name,
      standard: s.standard,
      monthly_fee: s.monthly_fee,
      total_annual_fee: s.total_annual_fee,
      academic_year: s.academic_year,
      joining_month,
      ending_month,
      applicable_months,
      total_paid,
      balance,
    };

    // Payment history (all individual payment records)
    const paymentsResult = await pool.query(
      `SELECT id, amount, mode, payment_date, recorded_at
       FROM payments
       WHERE student_id = $1
       ORDER BY recorded_at ASC`,
      [studentId]
    );

    const payments = paymentsResult.rows.map((p) => ({
      id: p.id,
      amount: p.amount,
      mode: p.mode,
      payment_date: p.payment_date,
      recorded_at: p.recorded_at,
    }));

    // Month-wise breakdown using running total within [joining_month, ending_month]
    const months = buildMonthBreakdown(s.monthly_fee, total_paid, joining_month, ending_month);

    res.json({ student, payments, months });
  } catch (err) {
    console.error('GET /api/students/:id/ledger error:', err);
    res.status(500).json({ error: 'Failed to fetch ledger' });
  }
});

// ─── POST /api/students ───────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { name, standard, joining_month, ending_month } = req.body;

  if (!name || !standard) {
    return res.status(400).json({ error: 'Name and standard are required' });
  }

  const normalizedJoiningMonth = normalizeJoiningMonth(joining_month);
  const normalizedEndingMonth = normalizeEndingMonth(ending_month);
  if (!normalizedJoiningMonth || !normalizedEndingMonth) {
    return res.status(400).json({ error: 'Invalid joining_month or ending_month' });
  }
  if (!isValidMonthRange(normalizedJoiningMonth, normalizedEndingMonth)) {
    return res.status(400).json({ error: 'ending_month cannot be before joining_month' });
  }

  const FEE_TABLE = {
    '4th': 500,
    '4': 500,
    '5th': 500,
    '5': 500,
    '6th': 600,
    '6': 600,
    '7th': 700,
    '7': 700,
    '8th': 700,
    '8': 700,
    '9th': 800,
    '9': 800,
    '10th': 800,
    '10': 800,
  };

  const monthly_fee = FEE_TABLE[standard] || FEE_TABLE[String(standard).toLowerCase().trim()] || 500;
  const total_annual_fee = calculateTotalAnnualFee(monthly_fee, normalizedJoiningMonth, normalizedEndingMonth);
  console.log(
    `[DEBUG] Adding student: ${name}, standard: ${standard}, joining_month: ${normalizedJoiningMonth}, ending_month: ${normalizedEndingMonth}, assigned fee: ${monthly_fee}, total_annual_fee: ${total_annual_fee}`
  );
  const academic_year = '2025-26';

  try {
    const result = await pool.query(
      `INSERT INTO students (name, standard, monthly_fee, total_annual_fee, academic_year, joining_month, ending_month)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, standard, monthly_fee, total_annual_fee, academic_year, normalizedJoiningMonth, normalizedEndingMonth]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /api/students error:', err);
    res.status(500).json({ error: 'Failed to add student' });
  }
});

// ─── PATCH /api/students/:id ──────────────────────────────────────────────────
router.patch('/:id', async (req, res) => {
  const studentId = parseInt(req.params.id, 10);
  if (isNaN(studentId)) return res.status(400).json({ error: 'Invalid student id' });

  const { joining_month, ending_month } = req.body;
  if (joining_month === undefined && ending_month === undefined) {
    return res.status(400).json({ error: 'joining_month or ending_month is required' });
  }

  try {
    const existing = await pool.query(
      'SELECT id, monthly_fee, joining_month, ending_month FROM students WHERE id = $1',
      [studentId]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const nextJoining =
      joining_month !== undefined
        ? normalizeJoiningMonth(joining_month)
        : normalizeJoiningMonth(existing.rows[0].joining_month);
    const nextEnding =
      ending_month !== undefined
        ? normalizeEndingMonth(ending_month)
        : normalizeEndingMonth(existing.rows[0].ending_month);

    if ((joining_month !== undefined && !joining_month) || !nextJoining) {
      return res.status(400).json({ error: 'Valid joining_month is required' });
    }
    if ((ending_month !== undefined && !ending_month) || !nextEnding) {
      return res.status(400).json({ error: 'Valid ending_month is required' });
    }
    if (!isValidMonthRange(nextJoining, nextEnding)) {
      return res.status(400).json({ error: 'ending_month cannot be before joining_month' });
    }

    const total_annual_fee = calculateTotalAnnualFee(existing.rows[0].monthly_fee, nextJoining, nextEnding);
    const updated = await pool.query(
      `UPDATE students
       SET joining_month = $1, ending_month = $2, total_annual_fee = $3
       WHERE id = $4
       RETURNING *`,
      [nextJoining, nextEnding, total_annual_fee, studentId]
    );

    res.json(updated.rows[0]);
  } catch (err) {
    console.error('PATCH /api/students/:id error:', err);
    res.status(500).json({ error: 'Failed to update student' });
  }
});

// ─── DELETE /api/students/:id ─────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  const studentId = parseInt(req.params.id, 10);
  if (isNaN(studentId)) return res.status(400).json({ error: 'Invalid student id' });

  try {
    // 1. Delete associated payments to avoid foreign key violations
    await pool.query('DELETE FROM payments WHERE student_id = $1', [studentId]);

    // 2. Delete the student
    const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING id', [studentId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully', id: studentId });
  } catch (err) {
    console.error('DELETE /api/students/:id error:', err);
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

module.exports = router;
