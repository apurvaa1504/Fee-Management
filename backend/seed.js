'use strict';
require('dotenv').config();
const pool = require('./db');

// ─── Fee structure ────────────────────────────────────────────────────────────
const FEE_TABLE = {
  '4th': 500,
  '5th': 500,
  '6th': 600,
  '7th': 700,
  '8th': 700,
  '9th': 800,
  '10th': 800,
};

// ─── Student list — fill in name and standard only ───────────────────────────
// The script automatically assigns monthly_fee and total_annual_fee.
// Add as many students as you need. Standard must be one of:
//   '4th' | '5th' | '6th' | '7th' | '8th' | '9th' | '10th'
const students = [
  // You can add default students here if you ever need to reset your database,
  // otherwise, manage students directly from the Dashboard.
];

const { normalizeJoiningMonth, normalizeEndingMonth, calculateTotalAnnualFee } = require('./feeUtils');

// ─── Seed ─────────────────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱 Seeding students...\n');

  for (const student of students) {
    const monthly_fee = FEE_TABLE[student.standard];

    if (!monthly_fee) {
      console.warn(`⚠️  Unknown standard "${student.standard}" for "${student.name}" — skipped`);
      continue;
    }

    const joining_month = normalizeJoiningMonth(student.joining_month) || 'June';
    const ending_month = normalizeEndingMonth(student.ending_month) || 'March';
    const total_annual_fee = calculateTotalAnnualFee(monthly_fee, joining_month, ending_month);

    try {
      const result = await pool.query(
        `INSERT INTO students (name, standard, monthly_fee, total_annual_fee, academic_year, joining_month, ending_month)
         VALUES ($1, $2, $3, $4, '2025-26', $5, $6)
         ON CONFLICT DO NOTHING
         RETURNING id, name, standard, monthly_fee, total_annual_fee, joining_month, ending_month`,
        [student.name, student.standard, monthly_fee, total_annual_fee, joining_month, ending_month]
      );

      if (result.rows.length > 0) {
        const r = result.rows[0];
        console.log(`  ✅  Inserted: ${r.name} (${r.standard}) — ₹${r.monthly_fee}/month, ₹${r.total_annual_fee}/year`);
      } else {
        console.log(`  ⏩  Skipped (already exists): ${student.name} (${student.standard})`);
      }
    } catch (err) {
      console.error(`  ❌  Error inserting ${student.name}:`, err.message);
    }
  }

  console.log('\n✅ Seeding complete.');
  await pool.end();
}

seed();
