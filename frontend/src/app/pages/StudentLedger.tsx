import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { StatusBadge } from '../components/StatusBadge';
import { api, StudentSummary, LedgerResponse } from '../api';

export function StudentLedger() {
  // Student list for dropdown
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  // Selected student ledger
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [ledger, setLedger] = useState<LedgerResponse | null>(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerError, setLedgerError] = useState<string | null>(null);

  // Fetch student list on mount
  useEffect(() => {
    api
      .getStudents()
      .then((data) => setStudents(data))
      .catch((err: Error) => setStudentsError(err.message))
      .finally(() => setStudentsLoading(false));
  }, []);

  // Fetch ledger when a student is selected
  useEffect(() => {
    if (!selectedStudentId) {
      setLedger(null);
      return;
    }
    setLedgerLoading(true);
    setLedgerError(null);
    setLedger(null);
    api
      .getStudentLedger(parseInt(selectedStudentId, 10))
      .then((data) => setLedger(data))
      .catch((err: Error) => setLedgerError(err.message))
      .finally(() => setLedgerLoading(false));
  }, [selectedStudentId]);

  const standardGroups = ['4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  // Map ledger month status to StatusBadge key
  const monthStatusKey = (status: string) => {
    if (status === 'Paid') return 'paid' as const;
    if (status === 'Partial') return 'partial' as const;
    if (status === 'Not Applicable') return 'not-applicable' as const;
    return 'pending' as const;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-[28px] text-[#1a2e4a] mb-8 m-0">Student Ledger</h1>

          {/* Student selector */}
          <div className="mb-6">
            {studentsError && (
              <div className="mb-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                ⚠️ Could not load students: {studentsError}
              </div>
            )}
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full max-w-md px-4 py-3 border border-gray-300 rounded-lg bg-white"
              disabled={studentsLoading}
            >
              <option value="">
                {studentsLoading ? 'Loading students…' : 'Search student by name or standard…'}
              </option>
              {standardGroups.map((std) => {
                const inStd = students.filter((s) => s.standard === std);
                if (inStd.length === 0) return null;
                return (
                  <optgroup key={std} label={`Standard ${std}`}>
                    {inStd.map((student) => (
                      <option key={student.id} value={String(student.id)}>
                        {student.name} — {student.standard}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          {/* Empty state */}
          {!selectedStudentId && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-500 text-lg">Select a student to view their ledger</p>
            </div>
          )}

          {/* Ledger loading */}
          {ledgerLoading && (
            <div className="flex items-center justify-center py-16 text-gray-500 text-lg">
              Loading ledger…
            </div>
          )}

          {/* Ledger error */}
          {ledgerError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              ⚠️ Failed to load ledger: {ledgerError}
            </div>
          )}

          {/* Ledger data */}
          {ledger && (
            <div className="space-y-6">
              {/* Student Fee Summary */}
              <div
                className="bg-white rounded-xl p-6"
                style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-[20px] text-[#1a2e4a] m-0">
                      {ledger.student.name} — {ledger.student.standard}
                    </h2>
                    {((ledger.student.joining_month && ledger.student.joining_month !== 'June') ||
                      (ledger.student.ending_month && ledger.student.ending_month !== 'March')) && (
                      <p className="text-sm text-gray-600 mt-1 mb-0">
                        Fee applicable:{' '}
                        <strong>
                          {ledger.student.joining_month || 'June'} – {ledger.student.ending_month || 'March'}
                        </strong>{' '}
                        ({ledger.student.applicable_months ?? Math.round(ledger.student.total_annual_fee / ledger.student.monthly_fee)} months
                        {ledger.student.ending_month && ledger.student.ending_month !== 'March'
                          ? ` • Left after ${ledger.student.ending_month}`
                          : ''}
                        )
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#f8fafc] rounded-lg p-4">
                  <div>
                    <p className="text-gray-600 text-sm mb-1 m-0">Monthly Fee</p>
                    <p className="text-[#1a2e4a] font-semibold m-0">
                      ₹{ledger.student.monthly_fee.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm mb-1 m-0">Total Annual Fee</p>
                    <p className="text-[#1a2e4a] font-semibold m-0">
                      ₹{ledger.student.total_annual_fee.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm mb-1 m-0">Total Paid</p>
                    <p className="text-[#1a8a4a] font-semibold m-0">
                      ₹{ledger.student.total_paid.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm mb-1 m-0">Balance</p>
                    <p
                      className={`font-semibold m-0 ${
                        ledger.student.balance > 0 ? 'text-[#e74c3c]' : 'text-[#2ecc71]'
                      }`}
                    >
                      ₹{ledger.student.balance.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Transactions */}
              <div
                className="bg-white rounded-xl p-6"
                style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
              >
                <h2 className="text-[20px] text-[#1a2e4a] mb-4 m-0">Payment Transactions</h2>

                {ledger.payments.length === 0 ? (
                  <p className="text-gray-500">No payments recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Sr. No.</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Payment Date</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Amount (₹)</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Mode</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Recorded At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ledger.payments.map((payment, index) => (
                          <tr
                            key={payment.id}
                            className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                          >
                            <td className="py-3 px-4">{index + 1}</td>
                            <td className="py-3 px-4">
                              {payment.payment_date
                                ? new Date(payment.payment_date).toLocaleDateString()
                                : '—'}
                            </td>
                            <td className="py-3 px-4">₹{payment.amount.toLocaleString()}</td>
                            <td className="py-3 px-4">
                              <span
                                className="inline-block px-3 py-1 rounded text-sm"
                                style={{
                                  backgroundColor:
                                    payment.mode === 'cash' ? '#f0f0f0' : '#e3f2fd',
                                  color: payment.mode === 'cash' ? '#333' : '#1976d2',
                                }}
                              >
                                {payment.mode === 'cash' ? '💵 Cash' : '📱 Online'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {new Date(payment.recorded_at).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Month-wise Breakdown */}
              <div
                className="bg-white rounded-xl p-6"
                style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
              >
                <h2 className="text-[20px] text-[#1a2e4a] mb-4 m-0">
                  Month-wise Fee Breakdown
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Month</th>
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Fee Due (₹)</th>
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">
                          Amount Settled (₹)
                        </th>
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ledger.months.map((row, index) => {
                        const isNotApplicable = row.status === 'Not Applicable';
                        return (
                          <tr
                            key={row.month}
                            className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                          >
                            <td className={`py-3 px-4 ${isNotApplicable ? 'text-gray-400' : ''}`}>
                              {row.month}
                            </td>
                            <td className={`py-3 px-4 ${isNotApplicable ? 'text-gray-400' : ''}`}>
                              {isNotApplicable ? '—' : `₹${row.fee_due.toLocaleString()}`}
                            </td>
                            <td className={`py-3 px-4 ${isNotApplicable ? 'text-gray-400' : ''}`}>
                              {isNotApplicable ? '—' : `₹${row.amount_settled.toLocaleString()}`}
                            </td>
                            <td className="py-3 px-4">
                              <StatusBadge status={monthStatusKey(row.status)} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
