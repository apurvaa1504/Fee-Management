'use strict';
const express = require('express');
const router = express.Router();
const pool = require('../db');

// ─── Helpers ──────────────────────────────────────────────────────────────────

const FEE_MONTHS = [
  'June', 'July', 'August', 'September', 'October',
  'November', 'December', 'January', 'February', 'March',
];

/**
 * Given a student's monthly_fee and total_paid, distribute the running total
 * across months in order (June first). Returns an array of 10 month objects.
 */
function buildMonthBreakdown(monthly_fee, total_paid) {
  let remaining = total_paid;
  return FEE_MONTHS.map((month) => {
    const fee_due = monthly_fee;
    const amount_settled = Math.min(remaining, fee_due);
    remaining = Math.max(0, remaining - fee_due);

    let status;
    if (amount_settled >= fee_due) {
      status = 'Paid';
    } else if (amount_settled > 0) {
      status = 'Partial';
    } else {
      status = 'Pending';
    }

    return { month, fee_due, amount_settled, status };
  });
}

/**
 * Calculate how many academic months have elapsed since June 2025 (inclusive).
 * Academic year: June 2025 (idx 0) → March 2026 (idx 9).
 * Returns a value between 1 and 10.
 */
function monthsElapsed() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0=Jan … 11=Dec

  // Academic month indices: Jun=5,Jul=6,Aug=7,Sep=8,Oct=9,Nov=10,Dec=11 (2025)
  //                          Jan=0,Feb=1,Mar=2 (2026)
  if (year === 2025) {
    if (month < 5) return 0; // before June 2025
    return month - 5 + 1;   // June=1 … Dec=7
  }
  if (year === 2026) {
    if (month <= 2) return 7 + month + 1; // Jan=8, Feb=9, Mar=10
    return 10; // after March 2026 — full year elapsed
  }
  if (year > 2026) return 10;
  return 0;
}

/**
 * Derive student status string from total_paid, total_annual_fee, monthly_fee.
 */
function deriveStatus(total_paid, total_annual_fee, monthly_fee) {
  if (total_paid >= total_annual_fee) return 'Fully Paid';
  const elapsed = monthsElapsed();
  const expected = monthly_fee * elapsed;
  if (elapsed > 0 && total_paid < expected) return 'Defaulter';
  return 'Ongoing';
}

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
        COALESCE(SUM(p.amount), 0)::int AS total_paid
      FROM students s
      LEFT JOIN payments p ON p.student_id = s.id
      GROUP BY s.id
      ORDER BY s.standard, s.name
    `);

    const students = rows.map((s) => {
      const total_paid = s.total_paid;
      const balance = s.total_annual_fee - total_paid;
      return {
        id: s.id,
        name: s.name,
        standard: s.standard,
        monthly_fee: s.monthly_fee,
        total_annual_fee: s.total_annual_fee,
        academic_year: s.academic_year,
        total_paid,
        balance,
        status: deriveStatus(total_paid, s.total_annual_fee, s.monthly_fee),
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
        s.id, s.name, s.standard, s.monthly_fee, s.total_annual_fee, s.academic_year,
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
    const total_paid = s.total_paid;
    const balance = s.total_annual_fee - total_paid;

    const student = {
      id: s.id,
      name: s.name,
      standard: s.standard,
      monthly_fee: s.monthly_fee,
      total_annual_fee: s.total_annual_fee,
      academic_year: s.academic_year,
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

    // Month-wise breakdown using running total
    const months = buildMonthBreakdown(s.monthly_fee, total_paid);

    res.json({ student, payments, months });
  } catch (err) {
    console.error('GET /api/students/:id/ledger error:', err);
    res.status(500).json({ error: 'Failed to fetch ledger' });
  }
});

// ─── POST /api/students ───────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { name, standard } = req.body;

  if (!name || !standard) {
    return res.status(400).json({ error: 'Name and standard are required' });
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
  console.log(`[DEBUG] Adding student: ${name}, standard: ${standard}, assigned fee: ${monthly_fee}`);
  const total_annual_fee = monthly_fee * 10;
  const academic_year = '2025-26';

  try {
    const result = await pool.query(
      `INSERT INTO students (name, standard, monthly_fee, total_annual_fee, academic_year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, standard, monthly_fee, total_annual_fee, academic_year]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /api/students error:', err);
    res.status(500).json({ error: 'Failed to add student' });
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
