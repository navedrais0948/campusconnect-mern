import { useCallback, useEffect, useState } from 'react';
import { Search, Users, X, Mail, GraduationCap } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import Pagination from '../../components/Pagination';
import StudentRegistrationsModal from '../../components/StudentRegistrationsModal';
import { EmptyState, ErrorState, PageHeader, PageLoader } from '../../components/StatusViews';
import { adminApi } from '../../api/services';
import { ACADEMIC_YEARS, formatDate, getErrorMessage } from '../../utils/formatters';

export default function ManageStudentsPage() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [year, setYear] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 20 };
      if (search.trim()) params.search = search.trim();
      if (department !== 'all') params.department = department;
      if (year !== 'all') params.year = year;
      const { data } = await adminApi.students(params);
      setStudents(data.data.students || []);
      setDepartments(data.data.departments || []);
      setPagination(data.data.pagination || { total: 0, page, limit: 20, pages: 1 });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, department, year, page]);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 250);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  useEffect(() => {
    setPage(1);
  }, [search, department, year]);

  return (
    <DashboardLayout role="admin">
      <PageHeader
        eyebrow="Directory"
        title="Registered Students"
        description="Search student accounts, filter by department or academic year, and track participation."
      />

      <div className="campus-card mb-6 grid gap-3 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, student ID, or department..."
            className="campus-input pl-10 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="sm:col-span-3">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="campus-input"
            aria-label="Filter by department"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="campus-input"
            aria-label="Filter by year"
          >
            <option value="all">All Years</option>
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <PageLoader message="Loading student directory..." />
      ) : error ? (
        <ErrorState title="Could not load students" message={error} onRetry={loadStudents} />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students found"
          description="No registered student accounts match your current search or filter."
        />
      ) : (
        <>
          <div className="campus-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Student</th>
                    <th className="px-4 py-3.5 font-semibold">Student ID</th>
                    <th className="px-4 py-3.5 font-semibold">Department / Year</th>
                    <th className="px-4 py-3.5 font-semibold text-center">Active Events</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((stu) => (
                    <tr key={stu._id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setSelectedStudentId(stu._id)}
                          className="text-left font-semibold text-slate-900 hover:text-teal-700"
                        >
                          {stu.name}
                        </button>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                          <Mail className="h-3 w-3" />
                          {stu.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-mono text-slate-700">
                        {stu.studentId || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <p className="font-medium text-slate-800">{stu.department || '—'}</p>
                        {stu.year && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-slate-400">
                            <GraduationCap className="h-3 w-3" />
                            {stu.year}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedStudentId(stu._id)}
                          className="inline-flex min-w-[2rem] items-center justify-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800 hover:bg-teal-100"
                          title="View student registration history"
                        >
                          {stu.activeRegistrations ?? 0}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(stu.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </>
      )}

      <StudentRegistrationsModal
        studentId={selectedStudentId}
        onClose={() => setSelectedStudentId(null)}
      />
    </DashboardLayout>
  );
}
