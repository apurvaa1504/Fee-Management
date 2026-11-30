import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { api, ACADEMIC_MONTHS, DashboardResponse, StudentSummary } from '../api';

export function Dashboard() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const [data, setData] = useState<DashboardResponse | null>(null);
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentStandard, setNewStudentStandard] = useState('4th');
  const [newStudentJoiningMonth, setNewStudentJoiningMonth] = useState('June');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingStudentId, setUpdatingStudentId] = useState<number | null>(null);

  const fetchData = () => {
    setLoading(true);
    Promise.all([api.getDashboard(), api.getStudents()])
      .then(([d, s]) => {
        setData(d);
        setStudents(s);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    setIsSubmitting(true);
    try {
      await api.addStudent({
        name: newStudentName,
        standard: newStudentStandard,
        joining_month: newStudentJoiningMonth,
      });
      setNewStudentName('');
      setNewStudentStandard('4th');
      setNewStudentJoiningMonth('June');
      fetchData();
    } catch (err: any) {
      alert(`Error adding student: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFeePeriodChange = async (
    id: number,
    payload: { joining_month?: string; ending_month?: string }
  ) => {
    setUpdatingStudentId(id);
    try {
      await api.updateStudentFeePeriod(id, payload);
      fetchData();
    } catch (err: any) {
      alert(`Error updating fee period: ${err.message}`);
    } finally {
      setUpdatingStudentId(null);
    }
  };

  const handleDeleteStudent = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This will also delete all their payment records.`)) {
      return;
    }
    try {
      await api.deleteStudent(id);
      fetchData();
    } catch (err: any) {
      alert(`Error deleting student: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-2">
            <h1 className="text-[28px] text-[#1a2e4a] m-0">Dashboard</h1>
            <p className="text-gray-600 m-0">{today}</p>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-20 text-gray-500 text-lg">
              Loading dashboard…
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              ⚠️ Failed to load dashboard: {error}
            </div>
          )}

          {data && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
                <div
                  className="bg-white rounded-xl p-6 relative"
                  style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
                >
                  <div className="absolute top-6 right-6 text-3xl">💰</div>
                  <p className="text-gray-600 mb-2 m-0">Monthly Collection</p>
                  <p className="text-[28px] text-[#1a2e4a] font-bold m-0">
                    ₹{data.total_collected_this_month.toLocaleString()}
                  </p>
                </div>

                <div
                  className="bg-white rounded-xl p-6 relative"
                  style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
                >
                  <div className="absolute top-6 right-6 text-3xl">💵</div>
                  <p className="text-gray-600 mb-2 m-0">Total Cash</p>
                  <p className="text-[28px] text-[#27ae60] font-bold m-0">
                    ₹{data.total_cash_amount.toLocaleString()}
                  </p>
                </div>

                <div
                  className="bg-white rounded-xl p-6 relative"
                  style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
                >
                  <div className="absolute top-6 right-6 text-3xl">💳</div>
                  <p className="text-gray-600 mb-2 m-0">Total Online</p>
                  <p className="text-[28px] text-[#8e44ad] font-bold m-0">
                    ₹{data.total_online_amount.toLocaleString()}
                  </p>
                </div>

                <div
                  className="bg-white rounded-xl p-6 relative"
                  style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
                >
                  <div className="absolute top-6 right-6 text-3xl">✅</div>
                  <p className="text-gray-600 mb-2 m-0">Fully Paid</p>
                  <p className="text-[28px] text-[#2ecc71] font-bold m-0">
                    {data.fully_paid_count}
                  </p>
                </div>

                <div
                  className="bg-white rounded-xl p-6 relative"
                  style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
                >
                  <div className="absolute top-6 right-6 text-3xl">⏳</div>
                  <p className="text-gray-600 mb-2 m-0">Total Pending</p>
                  <p className="text-[28px] text-[#e74c3c] font-bold m-0">
                    ₹{data.total_pending.toLocaleString()}
                  </p>
                </div>
              </div>

              <div
                className="bg-white rounded-xl p-6"
                style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
              >
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-[20px] text-[#1a2e4a] m-0">
                    Students Behind on Fees
                  </h2>
                  <div className="w-2 h-2 rounded-full bg-[#e74c3c]"></div>
                </div>

                {data.defaulters.length === 0 ? (
                  <div className="bg-[#d4f5e2] text-[#1a8a4a] px-4 py-3 rounded-lg">
                    All students are up to date! ✅
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Sr. No.</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Name</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Standard</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Expected Paid</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Actually Paid</th>
                          <th className="text-left py-3 px-4 text-[#1a2e4a]">Shortfall</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.defaulters.map((d, index) => (
                          <tr key={d.id} className="bg-[#fff5f5] border-b border-gray-100">
                            <td className="py-3 px-4">{index + 1}</td>
                            <td className="py-3 px-4">{d.name}</td>
                            <td className="py-3 px-4">{d.standard}</td>
                            <td className="py-3 px-4">₹{d.expected_paid.toLocaleString()}</td>
                            <td className="py-3 px-4">₹{d.actual_paid.toLocaleString()}</td>
                            <td className="py-3 px-4 text-[#e74c3c] font-bold">
                              ₹{d.shortfall.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div
                className="bg-white rounded-xl p-6 mt-8"
                style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
              >
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-[20px] text-[#1a2e4a] m-0">
                    Manage Students
                  </h2>
                  <div className="w-2 h-2 rounded-full bg-[#3498db]"></div>
                </div>

                <form onSubmit={handleAddStudent} className="flex flex-col sm:flex-row gap-4 mb-8 bg-[#f8fafc] p-4 rounded-lg border border-gray-100">
                  <input
                    type="text"
                    placeholder="Student Name"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded outline-none focus:border-[#3498db]"
                    required
                  />
                  <select
                    value={newStudentStandard}
                    onChange={(e) => setNewStudentStandard(e.target.value)}
                    className="w-full sm:w-32 px-4 py-2 border border-gray-200 rounded outline-none focus:border-[#3498db] bg-white"
                  >
                    <option value="4th">4th</option>
                    <option value="5th">5th</option>
                    <option value="6th">6th</option>
                    <option value="7th">7th</option>
                    <option value="8th">8th</option>
                    <option value="9th">9th</option>
                    <option value="10th">10th</option>
                  </select>
                  <select
                    value={newStudentJoiningMonth}
                    onChange={(e) => setNewStudentJoiningMonth(e.target.value)}
                    aria-label="Fee applicable from month"
                    className="w-full sm:w-44 px-4 py-2 border border-gray-200 rounded outline-none focus:border-[#3498db] bg-white"
                  >
                    {ACADEMIC_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        From {m}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#3498db] text-white px-6 py-2 rounded font-medium hover:bg-[#2980b9] transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Student'}
                  </button>
                </form>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Name</th>
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Standard</th>
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Fee From</th>
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Fee Till</th>
                        <th className="text-left py-3 px-4 text-[#1a2e4a]">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => {
                        const startIdx = ACADEMIC_MONTHS.indexOf(
                          (student.joining_month || 'June') as (typeof ACADEMIC_MONTHS)[number]
                        );
                        const endIdx = ACADEMIC_MONTHS.indexOf(
                          (student.ending_month || 'March') as (typeof ACADEMIC_MONTHS)[number]
                        );
                        return (
                          <tr key={student.id} className="border-b border-gray-100 hover:bg-[#f8fafc]">
                            <td className="py-3 px-4">{student.name}</td>
                            <td className="py-3 px-4">{student.standard}</td>
                            <td className="py-3 px-4">
                              <select
                                value={student.joining_month || 'June'}
                                onChange={(e) =>
                                  handleFeePeriodChange(student.id, { joining_month: e.target.value })
                                }
                                disabled={updatingStudentId === student.id}
                                aria-label={`Fee from month for ${student.name}`}
                                className="px-2 py-1 border border-gray-200 rounded bg-white text-sm outline-none focus:border-[#3498db] disabled:opacity-50"
                              >
                                {ACADEMIC_MONTHS.map((m, idx) => (
                                  <option key={m} value={m} disabled={endIdx !== -1 && idx > endIdx}>
                                    {m}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={student.ending_month || 'March'}
                                onChange={(e) =>
                                  handleFeePeriodChange(student.id, { ending_month: e.target.value })
                                }
                                disabled={updatingStudentId === student.id}
                                aria-label={`Fee till month for ${student.name}`}
                                className="px-2 py-1 border border-gray-200 rounded bg-white text-sm outline-none focus:border-[#3498db] disabled:opacity-50"
                              >
                                {ACADEMIC_MONTHS.map((m, idx) => (
                                  <option key={m} value={m} disabled={startIdx !== -1 && idx < startIdx}>
                                    {m}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                onClick={() => handleDeleteStudent(student.id, student.name)}
                                className="text-[#e74c3c] hover:text-[#c0392b] font-medium text-sm transition-colors"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {students.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-gray-500">
                            No students found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
