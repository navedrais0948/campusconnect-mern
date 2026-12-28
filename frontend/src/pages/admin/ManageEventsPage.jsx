import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Copy,
  Download,
  Edit3,
  PlusCircle,
  Search,
  Trash2,
  Users,
  X,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import ConfirmModal from '../../components/ConfirmModal';
import { EmptyState, ErrorState, PageHeader, PageLoader } from '../../components/StatusViews';
import { eventsApi } from '../../api/services';
import { downloadCsv } from '../../utils/csv';
import {
  EVENT_CATEGORIES,
  EVENT_STATUSES,
  formatDate,
  getCategoryBadgeClass,
  getErrorMessage,
  getStatusBadgeClass,
} from '../../utils/formatters';

export default function ManageEventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort: 'date_desc', limit: 100 };
      if (category !== 'All') params.category = category;
      if (status !== 'all') params.status = status;
      if (search.trim()) params.search = search.trim();
      const { data } = await eventsApi.list(params);
      setEvents(data.data.events || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [category, status, search]);

  useEffect(() => {
    const timer = setTimeout(loadEvents, 250);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { data } = await eventsApi.remove(toDelete._id);
      toast.success(data.message || 'Event deleted.');
      setToDelete(null);
      await loadEvents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleQuickStatusChange = async (ev, nextStatus) => {
    if (nextStatus === ev.status) return;
    try {
      await eventsApi.update(ev._id, { status: nextStatus });
      toast.success(`Event status updated to "${nextStatus}".`);
      await loadEvents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleExportEvents = () => {
    const headers = ['Title', 'Category', 'Status', 'Date', 'Start Time', 'Venue', 'Organizer', 'Registered', 'Capacity'];
    const rows = events.map((ev) => [
      ev.title,
      ev.category,
      ev.status,
      formatDate(ev.date),
      ev.startTime,
      ev.venue,
      ev.organizer,
      ev.registrationCount ?? 0,
      ev.capacity,
    ]);
    downloadCsv('campusconnect_events.csv', headers, rows);
    toast.success('Events CSV exported.');
  };

  return (
    <DashboardLayout role="admin">
      <PageHeader
        eyebrow="Event Management"
        title="Manage Events"
        description="Create, edit, publish, inspect registrations, or remove campus events."
        actions={
          <>
            {events.length > 0 && (
              <button type="button" onClick={handleExportEvents} className="btn-secondary">
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            )}
            <Link to="/admin/events/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Add New Event
            </Link>
          </>
        }
      />

      {/* Filter bar */}
      <div className="campus-card mb-6 grid gap-3 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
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
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="campus-input"
            aria-label="Filter by category"
          >
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="campus-input"
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            {EVENT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <PageLoader message="Loading events..." />
      ) : error ? (
        <ErrorState title="Could not load events" message={error} onRetry={loadEvents} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events found"
          description="Create a new event to publish it on CampusConnect, or clear your current filters."
          action={
            <Link to="/admin/events/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create Event
            </Link>
          }
        />
      ) : (
        <>
          {/* Mobile card view */}
          <div className="space-y-3 md:hidden">
            {events.map((ev) => (
              <div key={ev._id} className="campus-card space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-slate-900">{ev.title}</p>
                    <p className="text-xs text-slate-500">{ev.venue}</p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-slate-800">
                    {ev.registrationCount}/{ev.capacity}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClass(
                      ev.category
                    )}`}
                  >
                    {ev.category}
                  </span>
                  <span className="text-slate-600">{formatDate(ev.date)}</span>
                  <select
                    value={ev.status}
                    onChange={(e) => handleQuickStatusChange(ev, e.target.value)}
                    aria-label={`Change status for ${ev.title}`}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                      ev.status
                    )}`}
                  >
                    {EVENT_STATUSES.map((s) => (
                      <option key={s.value} value={s.value} className="bg-white text-slate-900">
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <Link
                    to={`/admin/events/${ev._id}/registrations`}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Users className="h-3.5 w-3.5" /> Roster
                  </Link>
                  <Link
                    to={`/admin/events/${ev._id}/edit`}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => navigate('/admin/events/new', { state: { cloneFrom: ev } })}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5" /> Clone
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(ev)}
                    className="ml-auto rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${ev.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table view */}
          <div className="campus-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Event</th>
                  <th className="px-4 py-3.5 font-semibold">Category</th>
                  <th className="px-4 py-3.5 font-semibold">Date</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Seats</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="max-w-xs">
                        <p className="truncate font-display text-sm font-bold text-slate-900">
                          {ev.title}
                        </p>
                        <p className="truncate text-xs text-slate-500">{ev.venue}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClass(
                          ev.category
                        )}`}
                      >
                        {ev.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-700 whitespace-nowrap">
                      <p className="font-semibold">{formatDate(ev.date)}</p>
                      <p className="text-slate-400">{ev.startTime}</p>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={ev.status}
                        onChange={(e) => handleQuickStatusChange(ev, e.target.value)}
                        aria-label={`Change status for ${ev.title}`}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize focus:outline-none focus:ring-2 focus:ring-teal-600/30 ${getStatusBadgeClass(
                          ev.status
                        )}`}
                      >
                        {EVENT_STATUSES.map((s) => (
                          <option key={s.value} value={s.value} className="bg-white text-slate-900">
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {ev.registrationCount} / {ev.capacity}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/events/${ev._id}`}
                          title="View public page"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/admin/events/${ev._id}/registrations`}
                          title="View registrations"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-teal-50 hover:border-teal-200 hover:text-teal-800"
                        >
                          <Users className="h-3.5 w-3.5" />
                          Roster
                        </Link>
                        <button
                          type="button"
                          onClick={() => navigate('/admin/events/new', { state: { cloneFrom: ev } })}
                          title="Duplicate event"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <Link
                          to={`/admin/events/${ev._id}/edit`}
                          title="Edit event"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(ev)}
                          title="Delete event"
                          className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        </>
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete this event?"
        message={
          toDelete
            ? `Permanently delete "${toDelete.title}"? All ${toDelete.registrationCount || 0} student registration(s) for this event will also be removed.`
            : ''
        }
        confirmLabel="Delete Event"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </DashboardLayout>
  );
}
