'use strict';
const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * Calculate how many academic months have elapsed since June 2025 (inclusive).
 * Academic year: June 2025 (idx 0) → March 2026 (idx 9).
 * Returns a value between 0 and 10.
 */
function monthsElapsed() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0=Jan … 11=Dec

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

// ─── GET /api/dashboard ───────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    // 1. Total collected this calendar month
    const collectedResult = await pool.query(`
      SELECT COALESCE(SUM(amount), 0)::int AS total
      FROM payments
      WHERE DATE_TRUNC('month', recorded_at) = DATE_TRUNC('month', NOW())
    `);
    const total_collected_this_month = collectedResult.rows[0].total;

    // 2. Total cash and online amounts
    const modeTotalsResult = await pool.query(`
      SELECT 
        COALESCE(SUM(amount) FILTER (WHERE mode = 'cash'), 0)::int AS cash_total,
        COALESCE(SUM(amount) FILTER (WHERE mode = 'online'), 0)::int AS online_total
      FROM payments
    `);
    const { cash_total, online_total } = modeTotalsResult.rows[0];

    // 3. All students with their total_paid
    const studentsResult = await pool.query(`
      SELECT
        s.id, s.name, s.standard, s.monthly_fee, s.total_annual_fee,
        COALESCE(SUM(p.amount), 0)::int AS total_paid
      FROM students s
      LEFT JOIN payments p ON p.student_id = s.id
      GROUP BY s.id
      ORDER BY s.standard, s.name
    `);
    const students = studentsResult.rows;

    // 4. Derived counts
    const elapsed = monthsElapsed();

    let fully_paid_count = 0;
    let total_pending = 0;
    const defaulters = [];

    for (const s of students) {
      const total_paid = s.total_paid;
      const balance = s.total_annual_fee - total_paid;
      total_pending += Math.max(0, balance);

      if (total_paid >= s.total_annual_fee) {
        fully_paid_count += 1;
      } else {
        const expected_paid = s.monthly_fee * elapsed;
        if (elapsed > 0 && total_paid < expected_paid) {
          defaulters.push({
            id: s.id,
            name: s.name,
            standard: s.standard,
            expected_paid,
            actual_paid: total_paid,
            shortfall: expected_paid - total_paid,
          });
        }
      }
    }

    res.json({
      total_collected_this_month,
      total_cash_amount: cash_total,
      total_online_amount: online_total,
      fully_paid_count,
      total_pending,
      defaulters,
    });
  } catch (err) {
    console.error('GET /api/dashboard error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

module.exports = router;
