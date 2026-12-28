import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CalendarPlus, Clock, MapPin, Search, Ticket, X, XCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import ConfirmModal from '../../components/ConfirmModal';
import { EmptyState, ErrorState, PageHeader, PageLoader } from '../../components/StatusViews';
import { registrationsApi } from '../../api/services';
import { downloadEventIcs } from '../../utils/calendar';
import {
  formatDate,
  getCategoryBadgeClass,
  getErrorMessage,
  getStatusBadgeClass,
} from '../../utils/formatters';

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('registered');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await registrationsApi.myList();
      setRegistrations(data.data.registrations || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const handleConfirmCancel = async () => {
    if (!selected) return;
    setCancelling(true);
    try {
      const { data } = await registrationsApi.cancel(selected._id);
      toast.success(data.message || 'Registration cancelled.');
      setSelected(null);
      await loadRegistrations();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const activeCount = registrations.filter((r) => r.status === 'registered').length;
  const cancelledCount = registrations.filter((r) => r.status === 'cancelled').length;
  const filtered = registrations.filter((r) => {
    if (r.status !== tab) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (r.event?.title || '').toLowerCase().includes(q) ||
      (r.event?.venue || '').toLowerCase().includes(q) ||
      (r.event?.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout role="student">
      <PageHeader
        eyebrow="My Schedule"
        title="My Registrations"
        description="View your confirmed event seats and cancel registrations when your plans change."
        actions={
          <Link to="/events" className="btn-primary">
            <Calendar className="h-4 w-4" />
            Find More Events
          </Link>
        }
      />

      {/* Tabs & search */}
      <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-2">
          {[
            { key: 'registered', label: `Active (${activeCount})` },
            { key: 'cancelled', label: `Cancelled (${cancelledCount})` },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
                tab === item.key
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter registrations..."
            className="campus-input py-2 pl-10 pr-8 text-xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <PageLoader message="Loading your registrations..." />
      ) : error ? (
        <ErrorState
          title="Could not load registrations"
          message={error}
          onRetry={loadRegistrations}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={
            tab === 'registered'
              ? 'No active registrations'
              : 'No cancelled registrations'
          }
          description={
            tab === 'registered'
              ? 'Browse upcoming events and reserve your seat to see them listed here.'
              : 'Any event registration you cancel will appear here for reference.'
          }
          action={
            tab === 'registered' ? (
              <Link to="/events" className="btn-primary">
                Browse Events
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((reg) => {
            const ev = reg.event;
            const canCancel = reg.status === 'registered' && ev.status !== 'completed';
            return (
              <div
                key={reg._id}
                className="campus-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClass(
                        ev.category
                      )}`}
                    >
                      {ev.category}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                        reg.status
                      )}`}
                    >
                      {reg.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      Registered {formatDate(reg.registeredAt)}
                    </span>
                  </div>

                  <Link
                    to={`/events/${ev._id}`}
                    className="mt-2 block font-display text-lg font-bold text-slate-900 hover:text-teal-700"
                  >
                    {ev.title}
                  </Link>

                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-teal-600" />
                      {formatDate(ev.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      {ev.startTime}
                      {ev.endTime ? ` — ${ev.endTime}` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-teal-600" />
                      {ev.venue}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  {reg.status === 'registered' && (
                    <button
                      type="button"
                      onClick={() => {
                        downloadEventIcs(ev);
                        toast.success('Calendar file downloaded (.ics).');
                      }}
                      className="btn-secondary py-2 text-xs"
                      title="Add to calendar"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      .ics
                    </button>
                  )}
                  <Link to={`/events/${ev._id}`} className="btn-secondary py-2 text-xs">
                    Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setSelected(reg)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(selected)}
        title="Cancel this registration?"
        message={
          selected
            ? `Your seat for "${selected.event.title}" will be released. You can re-register later if seats remain available.`
            : ''
        }
        confirmLabel="Yes, Cancel Seat"
        cancelLabel="Keep Seat"
        variant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setSelected(null)}
      />
    </DashboardLayout>
  );
}
