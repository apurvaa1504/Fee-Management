import { useEffect, useState, useCallback } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { api, StudentSummary } from '../api';

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#2ecc71] text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3"
      style={{ animation: 'fadeInUp 0.3s ease' }}
    >
      <span className="text-xl">✅</span>
      <span className="font-semibold">{message}</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function RecordPayment() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<'cash' | 'online'>('cash');
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const fetchStudents = useCallback(() => {
    setStudentsLoading(true);
    setStudentsError(null);
    api
      .getStudents()
      .then((data) => setStudents(data))
      .catch((err: Error) => setStudentsError(err.message))
      .finally(() => setStudentsLoading(false));
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const selectedStudent = students.find(
    (s) => String(s.id) === selectedStudentId
  );
  const isFullyPaid =
    selectedStudent != null &&
    selectedStudent.total_paid >= selectedStudent.total_annual_fee;

  const balanceRemaining = selectedStudent
    ? selectedStudent.balance
    : 0;

  const applicableMonths = selectedStudent
    ? selectedStudent.applicable_months ??
      (selectedStudent.monthly_fee > 0
        ? Math.round(selectedStudent.total_annual_fee / selectedStudent.monthly_fee)
        : 10)
    : 10;

  const monthsSettled = selectedStudent
    ? Math.floor(selectedStudent.total_paid / selectedStudent.monthly_fee)
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    setSubmitError(null);
    setSubmitting(true);

    try {
      await api.postPayment({
        student_id: selectedStudent.id,
        amount: parseInt(amount, 10),
        mode,
        payment_date: paymentDate,
      });

      setToast('Payment recorded successfully!');
      setSelectedStudentId('');
      setAmount('');
      setPaymentDate(new Date().toISOString().split('T')[0]);
      setMode('cash');
      fetchStudents(); // refresh student list so balances are up to date
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  // Group students by standard for the dropdown optgroups
  const standardGroups = ['4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <main className="flex-1 pt-24 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-[28px] text-[#1a2e4a] mb-8 m-0">Record a Payment</h1>

          <div className="max-w-[600px] mx-auto">
            <div
              className="bg-white rounded-xl p-6 sm:p-10"
              style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
            >
              {studentsError && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ Could not load students: {studentsError}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Student selector */}
                <div className="mb-6">
                  <label className="block mb-2 text-[#1a2e4a]">Select Student</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => {
                      setSelectedStudentId(e.target.value);
                      setSubmitError(null);
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                    required
                    disabled={studentsLoading}
                  >
                    <option value="">
                      {studentsLoading
                        ? 'Loading students…'
                        : 'Search student by name or standard…'}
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

                {/* Fee summary */}
                {selectedStudent && (
                  <>
                    {isFullyPaid ? (
                      <div className="mb-6 bg-[#d4f5e2] text-[#1a8a4a] px-4 py-3 rounded-lg">
                        {selectedStudent.ending_month && selectedStudent.ending_month !== 'March'
                          ? `This student's fee (till ${selectedStudent.ending_month}) is completely paid ✅`
                          : "This student's fee is completely paid ✅"}
                      </div>
                    ) : (
                      <div className="mb-6 bg-[#eef2f7] rounded-lg p-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <p className="text-gray-600 mb-1 m-0">Monthly Fee</p>
                            <p className="text-[#1a2e4a] font-semibold m-0">
                              ₹{selectedStudent.monthly_fee.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600 mb-1 m-0">Total Annual Fee</p>
                            <p className="text-[#1a2e4a] font-semibold m-0">
                              ₹{selectedStudent.total_annual_fee.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600 mb-1 m-0">Total Paid</p>
                            <p className="text-[#1a2e4a] font-semibold m-0">
                              ₹{selectedStudent.total_paid.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600 mb-1 m-0">Balance Remaining</p>
                            <p className="text-[#e74c3c] font-semibold m-0">
                              ₹{balanceRemaining.toLocaleString()}
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <p className="text-gray-600 mb-1 m-0">Months Settled</p>
                            <p className="text-[#1a2e4a] font-semibold m-0">
                              {monthsSettled} / {applicableMonths}
                            </p>
                            {((selectedStudent.joining_month && selectedStudent.joining_month !== 'June') ||
                              (selectedStudent.ending_month && selectedStudent.ending_month !== 'March')) && (
                              <p className="text-xs text-gray-500 mt-1 mb-0">
                                Fee applicable: {selectedStudent.joining_month || 'June'} – {selectedStudent.ending_month || 'March'} ({applicableMonths} months)
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <hr className="border-gray-200 mb-6" />

                    {/* Amount */}
                    <div className="mb-6">
                      <label className="block mb-2 text-[#1a2e4a]">Amount (₹)</label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Enter amount"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                        required
                        min={1}
                        disabled={isFullyPaid}
                      />
                    </div>

                    {/* Mode */}
                    <div className="mb-6">
                      <label className="block mb-2 text-[#1a2e4a]">Payment Mode</label>
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => setMode('cash')}
                          className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${mode === 'cash'
                              ? 'bg-[#1a2e4a] text-white border-[#1a2e4a]'
                              : 'bg-white text-[#1a2e4a] border-[#1a2e4a]'
                            }`}
                          disabled={isFullyPaid}
                        >
                          💵 Cash
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode('online')}
                          className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${mode === 'online'
                              ? 'bg-[#1a2e4a] text-white border-[#1a2e4a]'
                              : 'bg-white text-[#1a2e4a] border-[#1a2e4a]'
                            }`}
                          disabled={isFullyPaid}
                        >
                          📱 Online
                        </button>
                      </div>
                    </div>

                    {/* Payment date */}
                    <div className="mb-6">
                      <label className="block mb-2 text-[#1a2e4a]">
                        Payment Date (for reference only)
                      </label>
                      <input
                        type="date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                        required
                        disabled={isFullyPaid}
                      />
                    </div>

                    {/* Submit error */}
                    {submitError && (
                      <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                        ⚠️ {submitError}
                      </div>
                    )}

                    {/* Submit button */}
                    <button
                      type="submit"
                      className={`w-full h-12 rounded-lg transition-all ${isFullyPaid || submitting
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-[#1a2e4a] text-white hover:bg-[#152338]'
                        }`}
                      disabled={isFullyPaid || submitting}
                    >
                      {submitting ? 'Recording…' : 'Record Payment'}
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
