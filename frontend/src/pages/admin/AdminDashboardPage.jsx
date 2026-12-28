import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Megaphone,
  PlusCircle,
  Ticket,
  Users,
  CalendarCheck,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { ErrorState, PageHeader, PageLoader, StatCard } from '../../components/StatusViews';
import { adminApi } from '../../api/services';
import {
  formatDate,
  formatRelativeDate,
  getCategoryBadgeClass,
  getErrorMessage,
  getStatusBadgeClass,
} from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.stats();
      setData(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const stats = data?.stats || {};
  const recentEvents = data?.recentEvents || [];
  const recentRegistrations = data?.recentRegistrations || [];
  const categoryBreakdown = data?.categoryBreakdown || [];
  const nearlyFullEvents = data?.nearlyFullEvents || [];
  const maxCategoryCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));

  return (
    <DashboardLayout role="admin">
      <PageHeader
        eyebrow="Administration"
        title="Admin Dashboard"
        description="Monitor campus engagement, manage events and announcements, and review student registrations."
        actions={
          <>
            <Link to="/admin/announcements" className="btn-secondary">
              <Megaphone className="h-4 w-4" />
              Post Notice
            </Link>
            <Link to="/admin/events/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create Event
            </Link>
          </>
        }
      />

      {loading ? (
        <PageLoader message="Loading dashboard metrics..." />
      ) : error ? (
        <ErrorState title="Could not load admin stats" message={error} onRetry={loadStats} />
      ) : (
        <div className="space-y-8">
          {/* Stat cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Users}
              label="Registered Students"
              value={stats.totalStudents ?? 0}
              hint="Active student accounts"
              accent="navy"
            />
            <StatCard
              icon={Calendar}
              label="Total Events"
              value={stats.totalEvents ?? 0}
              hint={`${stats.upcomingEvents ?? 0} upcoming`}
              accent="teal"
            />
            <StatCard
              icon={Ticket}
              label="Active Registrations"
              value={stats.totalRegistrations ?? 0}
              hint="Confirmed student seats"
              accent="emerald"
            />
            <StatCard
              icon={Megaphone}
              label="Announcements"
              value={stats.totalAnnouncements ?? 0}
              hint="Published notices"
              accent="amber"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Recent Events */}
            <section className="campus-card p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="font-display text-lg font-bold text-slate-900">Recent Events</h2>
                <Link
                  to="/admin/events"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                >
                  Manage all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {recentEvents.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No events created yet.{' '}
                  <Link to="/admin/events/new" className="font-semibold text-teal-700 hover:underline">
                    Create your first event
                  </Link>
                  .
                </div>
              ) : (
                <div className="mt-3 divide-y divide-slate-100">
                  {recentEvents.map((ev) => (
                    <div
                      key={ev._id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/admin/events/${ev._id}/registrations`}
                          className="truncate block font-display text-sm font-bold text-slate-900 hover:text-teal-700"
                        >
                          {ev.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getCategoryBadgeClass(
                              ev.category
                            )}`}
                          >
                            {ev.category}
                          </span>
                          <span>{formatDate(ev.date)}</span>
                          <span className="capitalize">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                                ev.status
                              )}`}
                            >
                              {ev.status}
                            </span>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-slate-700">
                          {ev.registrationCount}/{ev.capacity}
                        </span>
                        <Link
                          to={`/admin/events/${ev._id}/edit`}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        >
                          Edit
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Category breakdown */}
            <section className="campus-card p-6 lg:col-span-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Events by Category
                </h2>
              </div>
              {categoryBreakdown.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  Category analytics will appear once events are published.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {categoryBreakdown.map((item) => {
                    const width = Math.round((item.count / maxCategoryCount) * 100);
                    return (
                      <div key={item.category}>
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-700">{item.category}</span>
                          <span className="text-slate-500">
                            {item.count} {item.count === 1 ? 'event' : 'events'}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-teal-600 transition-all"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Nearly full events alert */}
          {nearlyFullEvents.length > 0 && (
            <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-amber-900">
                  Capacity Alerts (80%+ Full)
                </h2>
                <Link to="/admin/events" className="text-xs font-semibold text-amber-800 hover:underline">
                  Review Events
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {nearlyFullEvents.map((ev) => (
                  <Link
                    key={ev._id}
                    to={`/admin/events/${ev._id}/registrations`}
                    className="rounded-xl border border-amber-200/80 bg-white p-3.5 transition-colors hover:border-amber-300"
                  >
                    <p className="truncate font-display text-sm font-bold text-slate-900">
                      {ev.title}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {ev.registrationCount} / {ev.capacity} seats
                      </span>
                      <span className="font-bold text-amber-700">{ev.fillPct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
                      <div
                        className={`h-full rounded-full ${ev.fillPct >= 100 ? 'bg-rose-500' : 'bg-amber-500'}`}
                        style={{ width: `${Math.min(100, ev.fillPct)}%` }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Recent Registrations */}
          <section className="campus-card p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-5 w-5 text-teal-600" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Latest Student Registrations
                </h2>
              </div>
            </div>
            {recentRegistrations.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No student registrations recorded yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                      <th className="pb-3 font-semibold">Student</th>
                      <th className="pb-3 font-semibold">Department</th>
                      <th className="pb-3 font-semibold">Event</th>
                      <th className="pb-3 font-semibold text-right">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentRegistrations.map((reg) => (
                      <tr key={reg._id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-slate-900">{reg.student.name}</p>
                          <p className="text-xs text-slate-500">{reg.student.email}</p>
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-600">
                          {reg.student.department || '—'}
                        </td>
                        <td className="py-3 pr-4">
                          <Link
                            to={`/admin/events/${reg.event._id}/registrations`}
                            className="font-medium text-teal-700 hover:underline"
                          >
                            {reg.event.title}
                          </Link>
                        </td>
                        <td className="py-3 text-right text-xs text-slate-500">
                          {formatRelativeDate(reg.registeredAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
