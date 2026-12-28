import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Megaphone,
  Pin,
  Ticket,
  UserCheck,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import EventCard from '../../components/EventCard';
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  StatCard,
} from '../../components/StatusViews';
import { announcementsApi, eventsApi, registrationsApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import {
  formatDate,
  formatRelativeDate,
  getAnnouncementBadgeClass,
  getErrorMessage,
} from '../../utils/formatters';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [regRes, evRes, anRes] = await Promise.all([
        registrationsApi.myList({ status: 'registered' }),
        eventsApi.list({ upcoming: 'true', limit: 3 }),
        announcementsApi.list({ limit: 3 }),
      ]);
      setRegistrations(regRes.data.data.registrations || []);
      setUpcomingEvents(evRes.data.data.events || []);
      setAnnouncements(anRes.data.data.announcements || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const firstName = user?.name?.split(' ')[0] || 'Student';
  const nextRegistered = registrations
    .filter((r) => r.event && r.event.status !== 'completed' && r.event.status !== 'cancelled')
    .sort((a, b) => new Date(a.event.date) - new Date(b.event.date))[0];
  const daysUntilNext = nextRegistered
    ? Math.max(0, Math.ceil((new Date(nextRegistered.event.date) - Date.now()) / 86400000))
    : null;

  return (
    <DashboardLayout role="student">
      <PageHeader
        eyebrow="Student Portal"
        title={`Welcome back, ${firstName}`}
        description="Track your registered events, discover what is coming up, and catch the latest campus updates."
        actions={
          <Link to="/events" className="btn-primary">
            <Calendar className="h-4 w-4" />
            Browse Events
          </Link>
        }
      />

      {loading ? (
        <PageLoader message="Loading your dashboard..." />
      ) : error ? (
        <ErrorState title="Could not load dashboard" message={error} onRetry={loadDashboard} />
      ) : (
        <div className="space-y-8">
          {/* Next Registered Event Highlight */}
          {nextRegistered && (
            <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-lg">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
                    Next on Your Schedule{' '}
                    {daysUntilNext === 0
                      ? '• Happening Today'
                      : daysUntilNext === 1
                      ? '• Tomorrow'
                      : `• In ${daysUntilNext} days`}
                  </p>
                  <h2 className="mt-1 truncate font-display text-xl font-extrabold text-white">
                    {nextRegistered.event.title}
                  </h2>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                    <span>{formatDate(nextRegistered.event.date)}</span>
                    <span>{nextRegistered.event.startTime}</span>
                    <span>{nextRegistered.event.venue}</span>
                  </p>
                </div>
                <Link
                  to={`/events/${nextRegistered.event._id}`}
                  className="btn-primary shrink-0 px-5 py-2.5 text-xs"
                >
                  Open Event Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          )}

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={Ticket}
              label="Active Registrations"
              value={registrations.length}
              hint="Events you're currently attending"
              accent="teal"
            />
            <StatCard
              icon={Calendar}
              label="Upcoming Events"
              value={upcomingEvents.length}
              hint="Featured on your feed"
              accent="navy"
            />
            <StatCard
              icon={Megaphone}
              label="Recent Notices"
              value={announcements.length}
              hint="Latest campus announcements"
              accent="amber"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* My Registered Events preview */}
            <section className="campus-card p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Your Registered Events
                </h2>
                <Link
                  to="/student/registrations"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                >
                  Manage all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {registrations.length === 0 ? (
                <div className="py-10 text-center">
                  <UserCheck className="mx-auto h-9 w-9 text-slate-300" />
                  <p className="mt-2.5 text-sm font-semibold text-slate-700">
                    No active registrations yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Explore campus events and reserve your seat in one click.
                  </p>
                  <Link to="/events" className="btn-secondary mt-4 text-xs">
                    Explore Events
                  </Link>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {registrations.slice(0, 4).map((reg) => (
                    <Link
                      key={reg._id}
                      to={`/events/${reg.event._id}`}
                      className="flex items-center justify-between gap-4 py-3.5 group"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-teal-700">
                          {reg.event.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-teal-600" />
                            {formatDate(reg.event.date)}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {reg.event.venue}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        Confirmed
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Announcements */}
            <section className="campus-card p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <h2 className="font-display text-lg font-bold text-slate-900">Announcements</h2>
                <Link
                  to="/announcements"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {announcements.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No announcements right now.
                </p>
              ) : (
                <div className="mt-4 space-y-3.5">
                  {announcements.map((item) => (
                    <Link
                      key={item._id}
                      to="/announcements"
                      className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-slate-200 hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${getAnnouncementBadgeClass(
                            item.category
                          )}`}
                        >
                          {item.pinned && <Pin className="h-2.5 w-2.5" />}
                          {item.category}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatRelativeDate(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900 line-clamp-1">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{item.content}</p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Discover Upcoming */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Upcoming Events for You
              </h2>
              <Link
                to="/events"
                className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline"
              >
                See all events <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming events yet"
                description="Check back soon for new campus workshops, hackathons, and club gatherings."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
