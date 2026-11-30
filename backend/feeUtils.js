'use strict';

const FEE_MONTHS = [
  'June', 'July', 'August', 'September', 'October',
  'November', 'December', 'January', 'February', 'March',
];

/**
 * Normalize a month string to its canonical name in FEE_MONTHS, using fallbackMonth when empty.
 * Returns null if a non-empty value does not match any valid academic month.
 */
function normalizeAcademicMonth(monthValue, fallbackMonth = 'June') {
  if (monthValue === undefined || monthValue === null || String(monthValue).trim() === '') {
    return fallbackMonth;
  }
  const normalized = String(monthValue).trim().toLowerCase();
  const match = FEE_MONTHS.find((m) => m.toLowerCase() === normalized);
  return match || null;
}

function normalizeJoiningMonth(joiningMonth) {
  return normalizeAcademicMonth(joiningMonth, 'June');
}

function normalizeEndingMonth(endingMonth) {
  return normalizeAcademicMonth(endingMonth, 'March');
}

/**
 * Return the 0-based index in FEE_MONTHS for a student's joining month (defaults to 0 = June).
 */
function getJoiningMonthIndex(joiningMonth) {
  const canonical = normalizeJoiningMonth(joiningMonth);
  if (!canonical) return 0;
  return FEE_MONTHS.indexOf(canonical);
}

/**
 * Return the 0-based index in FEE_MONTHS for a student's ending month (defaults to 9 = March).
 */
function getEndingMonthIndex(endingMonth) {
  const canonical = normalizeEndingMonth(endingMonth);
  if (!canonical) return FEE_MONTHS.length - 1;
  return FEE_MONTHS.indexOf(canonical);
}

/**
 * Check that joiningMonth is not after endingMonth.
 */
function isValidMonthRange(joiningMonth, endingMonth) {
  return getJoiningMonthIndex(joiningMonth) <= getEndingMonthIndex(endingMonth);
}

/**
 * Number of applicable academic months from joiningMonth through endingMonth (inclusive).
 */
function getApplicableMonthCount(joiningMonth = 'June', endingMonth = 'March') {
  const startIdx = getJoiningMonthIndex(joiningMonth);
  const endIdx = getEndingMonthIndex(endingMonth);
  return Math.max(0, endIdx - startIdx + 1);
}

/**
 * Compute total annual fee for the applicable months from joiningMonth through endingMonth.
 */
function calculateTotalAnnualFee(monthlyFee, joiningMonth = 'June', endingMonth = 'March') {
  return monthlyFee * getApplicableMonthCount(joiningMonth, endingMonth);
}

/**
 * Given a student's monthly_fee, total_paid, joining_month, and ending_month, mark months
 * outside [joining_month, ending_month] as 'Not Applicable' and distribute total_paid
 * across applicable months in order starting from joining_month.
 */
function buildMonthBreakdown(monthly_fee, total_paid, joining_month = 'June', ending_month = 'March') {
  const startIdx = getJoiningMonthIndex(joining_month);
  const endIdx = getEndingMonthIndex(ending_month);
  let remaining = total_paid;

  return FEE_MONTHS.map((month, idx) => {
    if (idx < startIdx || idx > endIdx) {
      return {
        month,
        fee_due: 0,
        amount_settled: 0,
        status: 'Not Applicable',
      };
    }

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
 * Academic year: June 2025 (idx 0) -> March 2026 (idx 9).
 * Returns a value between 0 and 10.
 */
function monthsElapsed() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0=Jan ... 11=Dec

  if (year === 2025) {
    if (month < 5) return 0;
    return month - 5 + 1;
  }
  if (year === 2026) {
    if (month <= 2) return 7 + month + 1;
    return 10;
  }
  if (year > 2026) return 10;
  return 0;
}

/**
 * Expected cumulative fee paid to date for a student, taking joining_month and ending_month into account.
 */
function getExpectedPaid(monthly_fee, total_annual_fee, joining_month = 'June', ending_month = 'March') {
  const elapsed = monthsElapsed();
  const startIdx = getJoiningMonthIndex(joining_month);
  const endIdx = getEndingMonthIndex(ending_month);
  const applicableElapsed = Math.max(0, Math.min(elapsed, endIdx + 1) - startIdx);
  return Math.min(total_annual_fee, monthly_fee * applicableElapsed);
}

/**
 * Derive student status string from total_paid, total_annual_fee, monthly_fee, joining_month, and ending_month.
 */
function deriveStatus(total_paid, total_annual_fee, monthly_fee, joining_month = 'June', ending_month = 'March') {
  if (total_paid >= total_annual_fee) return 'Fully Paid';
  const expected = getExpectedPaid(monthly_fee, total_annual_fee, joining_month, ending_month);
  if (expected > 0 && total_paid < expected) return 'Defaulter';
  return 'Ongoing';
}

module.exports = {
  FEE_MONTHS,
  normalizeJoiningMonth,
  normalizeEndingMonth,
  getJoiningMonthIndex,
  getEndingMonthIndex,
  isValidMonthRange,
  getApplicableMonthCount,
  calculateTotalAnnualFee,
  buildMonthBreakdown,
  monthsElapsed,
  getExpectedPaid,
  deriveStatus,
};
