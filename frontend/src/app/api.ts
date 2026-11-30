// ─── Base URL ─────────────────────────────────────────────────────────────────
// In development, the Vite dev server runs on a different port from the backend.
// VITE_API_URL can be set in a .env file at the project root, e.g.:
//   VITE_API_URL=https://fee-management-gerb.onrender.com
// If not set, falls back to '' (same origin — works when served by Express in production).
const BASE_URL = (import.meta.env.VITE_API_URL as string) || '';

// ─── Types ────────────────────────────────────────────────────────────────────
export const ACADEMIC_MONTHS = [
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'January',
  'February',
  'March',
] as const;

export interface StudentSummary {
  id: number;
  name: string;
  standard: string;
  monthly_fee: number;
  total_annual_fee: number;
  academic_year: string;
  joining_month?: string;
  ending_month?: string;
  applicable_months?: number;
  total_paid: number;
  balance: number;
  status: 'Fully Paid' | 'Ongoing' | 'Defaulter';
}

export interface PaymentRecord {
  id: number;
  amount: number;
  mode: 'cash' | 'online';
  payment_date: string;
  recorded_at: string;
}

export interface MonthRow {
  month: string;
  fee_due: number;
  amount_settled: number;
  status: 'Paid' | 'Partial' | 'Pending' | 'Not Applicable';
}

export interface LedgerResponse {
  student: Omit<StudentSummary, 'status'>;
  payments: PaymentRecord[];
  months: MonthRow[];
}

export interface DashboardResponse {
  total_collected_this_month: number;
  total_cash_amount: number;
  total_online_amount: number;
  fully_paid_count: number;
  total_pending: number;
  defaulters: {
    id: number;
    name: string;
    standard: string;
    expected_paid: number;
    actual_paid: number;
    shortfall: number;
  }[];
}

export interface NewPayment {
  student_id: number;
  amount: number;
  mode: 'cash' | 'online';
  payment_date: string;
}

// ─── Fetch helpers ────────────────────────────────────────────────────────────
async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getStudents: () =>
    apiFetch<StudentSummary[]>('/api/students'),

  getStudentLedger: (id: number) =>
    apiFetch<LedgerResponse>(`/api/students/${id}/ledger`),

  getDashboard: () =>
    apiFetch<DashboardResponse>('/api/dashboard'),

  postPayment: (payload: NewPayment) =>
    apiFetch<PaymentRecord>('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  addStudent: (payload: { name: string; standard: string; joining_month?: string; ending_month?: string }) =>
    apiFetch<{ id: number; name: string; standard: string; monthly_fee: number; total_annual_fee: number; academic_year: string; joining_month?: string; ending_month?: string }>('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  updateStudentFeePeriod: (id: number, payload: { joining_month?: string; ending_month?: string }) =>
    apiFetch<{ id: number; name: string; standard: string; monthly_fee: number; total_annual_fee: number; academic_year: string; joining_month: string; ending_month: string }>(`/api/students/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  deleteStudent: (id: number) =>
    apiFetch<{ message: string; id: number }>(`/api/students/${id}`, {
      method: 'DELETE',
    }),
};
