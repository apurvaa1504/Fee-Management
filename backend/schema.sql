-- ============================================================
-- Tuition Fee Manager — PostgreSQL Schema
-- Run this in psql after creating the database.
-- ============================================================

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id               SERIAL PRIMARY KEY,
  name             TEXT        NOT NULL,
  standard         TEXT        NOT NULL,
  monthly_fee      INTEGER     NOT NULL,
  total_annual_fee INTEGER     NOT NULL,
  academic_year    TEXT        NOT NULL DEFAULT '2025-26',
  joining_month    TEXT        NOT NULL DEFAULT 'June',
  ending_month     TEXT        NOT NULL DEFAULT 'March'
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id            SERIAL PRIMARY KEY,
  student_id    INTEGER     NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  amount        INTEGER     NOT NULL,
  mode          TEXT        NOT NULL CHECK (mode IN ('cash', 'online')),
  payment_date  TEXT        NOT NULL,
  recorded_at   TIMESTAMP   NOT NULL DEFAULT NOW()
);
