import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Download,
  MapPin,
  Search,
  Users,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import ConfirmModal from '../../components/ConfirmModal';
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  StatCard,
} from '../../components/StatusViews';
import { eventsApi, registrationsApi } from '../../api/services';
import { downloadCsv } from '../../utils/csv';
import { formatDate, getErrorMessage, getStatusBadgeClass } from '../../utils/formatters';

export default function EventRegistrationsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRoster = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await eventsApi.registrations(id);
      setEvent(data.data.event);
      setRegistrations(data.data.registrations || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRoster();
  }, [loadRoster]);

  const filtered = registrations.filter((reg) => {
    if (statusFilter !== 'all' && reg.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const s = reg.student || {};
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.studentId || '').toLowerCase().includes(q) ||
      (s.department || '').toLowerCase().includes(q)
    );
  });

  const handleExportCsv = () => {
    const header = ['Name', 'Email', 'Student ID', 'Department', 'Year', 'Status', 'Registered At'];
    const rows = filtered.map((reg) => [
      reg.student?.name || '',
      reg.student?.email || '',
      reg.student?.studentId || '',
      reg.student?.department || '',
      reg.student?.year || '',
      reg.status,
      formatDate(reg.registeredAt),
    ]);
    const filename = `${(event?.title || 'event').replace(/[^a-z0-9]/gi, '_').toLowerCase()}_registrations.csv`;
    downloadCsv(filename, header, rows);
  };

  const handleAdminCancel = async () => {
    if (!toCancel) return;
    setCancelling(true);
    try {
      const { data } = await registrationsApi.cancel(toCancel._id);
      toast.success(data.message || 'Student registration released.');
      setToCancel(null);
      await loadRoster();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const activeCount = registrations.filter((r) => r.status === 'registered').length;
  const cancelledCount = registrations.filter((r) => r.status === 'cancelled').length;

  return (
    <DashboardLayout role="admin">
      <div className="mb-4">
        <Link
          to="/admin/events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Events
        </Link>
      </div>

      {loading ? (
        <PageLoader message="Loading registration roster..." />
      ) : error ? (
        <ErrorState title="Could not load registrations" message={error} onRetry={loadRoster} />
      ) : (
        <>
          <PageHeader
            eyebrow="Event Roster"
            title={event?.title || 'Event Registrations'}
            description={
              event
                ? `${formatDate(event.date)} • ${event.startTime} • ${event.venue}`
                : ''
            }
            actions={
              filtered.length > 0 && (
                <button type="button" onClick={handleExportCsv} className="btn-secondary">
                  <Download className="h-4 w-4" />
                  Export CSV
                </button>
              )
            }
          />

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={Users}
              label="Active Registered"
              value={activeCount}
              hint={`Out of ${event?.capacity ?? 0} total seats`}
              accent="teal"
            />
            <StatCard
              icon={Calendar}
              label="Seats Remaining"
              value={event?.seatsLeft ?? 0}
              hint="Available for sign-up"
              accent="emerald"
            />
            <StatCard
              icon={MapPin}
              label="Cancelled"
              value={cancelledCount}
              hint="Released seats"
              accent="amber"
            />
          </div>

          {/* Search & filter */}
          <div className="campus-card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student name, email, ID, or department..."
                className="campus-input pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="campus-input sm:w-48"
              aria-label="Filter registration status"
            >
              <option value="all">All Statuses</option>
              <option value="registered">Registered Only</option>
              <option value="cancelled">Cancelled Only</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No registrations found"
              description={
                registrations.length === 0
                  ? 'No students have registered for this event yet.'
                  : 'No registrations match your current search or filter.'
              }
            />
          ) : (
            <>
              {/* Mobile roster cards */}
              <div className="space-y-3 md:hidden">
                {filtered.map((reg) => (
                  <div key={reg._id} className="campus-card space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {reg.student?.name || 'Unknown'}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {reg.student?.email || '—'}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                          reg.status
                        )}`}
                      >
                        {reg.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      {reg.student?.studentId && (
                        <span className="font-mono">{reg.student.studentId}</span>
                      )}
                      <span>{reg.student?.department || 'No dept.'}</span>
                      <span>{formatDate(reg.registeredAt)}</span>
                    </div>
                    {reg.status === 'registered' && (
                      <div className="border-t border-slate-100 pt-2.5">
                        <button
                          type="button"
                          onClick={() => setToCancel(reg)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Release Seat
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Desktop table view */}
              <div className="campus-card hidden overflow-hidden md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Student</th>
                      <th className="px-4 py-3.5 font-semibold">Student ID</th>
                      <th className="px-4 py-3.5 font-semibold">Department / Year</th>
                      <th className="px-4 py-3.5 font-semibold">Status</th>
                      <th className="px-4 py-3.5 font-semibold text-right">Registered On</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((reg) => (
                      <tr key={reg._id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{reg.student?.name || 'Unknown'}</p>
                          <p className="text-xs text-slate-500">{reg.student?.email || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono text-slate-700">
                          {reg.student?.studentId || '—'}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          <p>{reg.student?.department || '—'}</p>
                          <p className="text-slate-400">{reg.student?.year || ''}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                              reg.status
                            )}`}
                          >
                            {reg.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right text-xs text-slate-500 whitespace-nowrap">
                          {formatDate(reg.registeredAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {reg.status === 'registered' ? (
                            <button
                              type="button"
                              onClick={() => setToCancel(reg)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Release
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            </>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(toCancel)}
        title="Release this student seat?"
        message={
          toCancel
            ? `Cancel registration for ${toCancel.student?.name || 'this student'} and free their seat for "${event?.title}"?`
            : ''
        }
        confirmLabel="Release Seat"
        variant="danger"
        loading={cancelling}
        onConfirm={handleAdminCancel}
        onCancel={() => setToCancel(null)}
      />
    </DashboardLayout>
  );
}
