import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { StatusBadge } from '../components/StatusBadge';
import { api, StudentSummary } from '../api';

export function AllStudents() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStandard, setSelectedStandard] = useState('All');

  const standards = ['All', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  useEffect(() => {
    api
      .getStudents()
      .then((data) => setStudents(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredStudents =
    selectedStandard === 'All'
      ? students
      : students.filter((s) => s.standard === selectedStandard);

  // Map API status string to StatusBadge key
  const statusKey = (s: StudentSummary) => {
    if (s.status === 'Fully Paid') return 'fully-paid';
    if (s.status === 'Defaulter') return 'defaulter';
    return 'ongoing';
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-[28px] text-[#1a2e4a] mb-6 m-0">All Students</h1>

          <div className="flex flex-wrap gap-3 mb-6">
            {standards.map((std) => (
              <button
                key={std}
                onClick={() => setSelectedStandard(std)}
                className={`px-5 py-2 rounded-full border-2 transition-all ${selectedStandard === std
                    ? 'bg-[#1a2e4a] text-white border-[#1a2e4a]'
                    : 'bg-white text-[#1a2e4a] border-[#1a2e4a] hover:bg-gray-50'
                  }`}
              >
                {std}
              </button>
            ))}
          </div>

          {loading && (
            <div className="flex items-center justify-center py-20 text-gray-500 text-lg">
              Loading students…
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              ⚠️ Failed to load students: {error}
            </div>
          )}

          {!loading && !error && (
            <div
              className="bg-white rounded-xl overflow-hidden"
              style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="sticky top-0">
                    <tr className="bg-[#1a2e4a] text-white">
                      <th className="text-left py-4 px-4">Sr. No.</th>
                      <th className="text-left py-4 px-4">Name</th>
                      <th className="text-left py-4 px-4">Standard</th>
                      <th className="text-left py-4 px-4">Monthly Fee (₹)</th>
                      <th className="text-left py-4 px-4">Total Annual Fee (₹)</th>
                      <th className="text-left py-4 px-4">Total Paid (₹)</th>
                      <th className="text-left py-4 px-4">Balance (₹)</th>
                      <th className="text-left py-4 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-gray-500">
                          No students found.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student, index) => (
                        <tr
                          key={student.id}
                          className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                        >
                          <td className="py-4 px-4">{index + 1}</td>
                          <td className="py-4 px-4">
                            <div>{student.name}</div>
                            {((student.joining_month && student.joining_month !== 'June') ||
                              (student.ending_month && student.ending_month !== 'March')) && (
                              <div className="text-xs text-gray-500">
                                {student.joining_month && student.joining_month !== 'June' && student.ending_month && student.ending_month !== 'March'
                                  ? `${student.joining_month} – ${student.ending_month}`
                                  : student.joining_month && student.joining_month !== 'June'
                                    ? `Joined ${student.joining_month}`
                                    : `Left after ${student.ending_month}`}
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-4">{student.standard}</td>
                          <td className="py-4 px-4">₹{student.monthly_fee.toLocaleString()}</td>
                          <td className="py-4 px-4">
                            <div>₹{student.total_annual_fee.toLocaleString()}</div>
                            {student.applicable_months !== undefined && student.applicable_months < 10 && (
                              <div className="text-xs text-gray-500">
                                {student.applicable_months} months
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-4">₹{student.total_paid.toLocaleString()}</td>
                          <td
                            className={`py-4 px-4 font-bold ${student.balance > 0 ? 'text-[#e74c3c]' : 'text-[#2ecc71]'
                              }`}
                          >
                            ₹{student.balance.toLocaleString()}
                          </td>
                          <td className="py-4 px-4">
                            <StatusBadge status={statusKey(student)} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
