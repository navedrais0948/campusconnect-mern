import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Pin,
  Search,
  CheckCircle2,
} from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import EventCard from '../../components/EventCard';
import { SkeletonEventCard } from '../../components/StatusViews';
import { announcementsApi, eventsApi } from '../../api/services';
import {
  formatRelativeDate,
  getAnnouncementBadgeClass,
  getErrorMessage,
} from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

const categoryPills = [
  { label: 'Hackathon', desc: 'Build & compete' },
  { label: 'Workshop', desc: 'Hands-on skills' },
  { label: 'Technical', desc: 'Talks & labs' },
  { label: 'Cultural', desc: 'Arts & music' },
  { label: 'Sports', desc: 'Tournaments' },
  { label: 'Seminar', desc: 'Career & research' },
];

export default function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [evRes, anRes] = await Promise.all([
          eventsApi.list({ upcoming: 'true', limit: 3 }),
          announcementsApi.list({ limit: 3 }),
        ]);
        if (!active) return;
        setEvents(evRes.data.data.events || []);
        setAnnouncements(anRes.data.data.announcements || []);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicLayout>
      {/* Hero section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <div className="relative lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
              College Community & Event Hub
            </div>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Every campus event, club meetup, and notice —{' '}
              <span className="text-teal-400">in one place.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover upcoming workshops, hackathons, cultural nights, and sports fixtures.
              Reserve your seat in one click, manage your schedule, and stay ahead with official
              announcements.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/events" className="btn-primary px-6 py-3 text-sm">
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Link>
              {isAuthenticated ? (
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/student/dashboard'}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
                >
                  Open Dashboard
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
                >
                  Create Student Account
                </Link>
              )}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-slate-400">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                One-click registration
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Duplicate-seat protection
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Live seat availability
              </span>
            </div>
          </div>

          {/* Right visual panel */}
          <div className="relative lg:col-span-5">
            <div className="rounded-3xl border border-slate-700/70 bg-slate-800/60 p-6 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                    Platform Highlights
                  </p>
                  <p className="mt-0.5 font-display text-lg font-bold text-white">
                    Built for students & admins
                  </p>
                </div>
                <Calendar className="h-6 w-6 text-slate-400" />
              </div>

              <div className="mt-5 space-y-3.5">
                {[
                  {
                    icon: Search,
                    title: 'Smart Event Discovery',
                    text: 'Filter by category, search titles or venues, and check remaining seats live.',
                  },
                  {
                    icon: Ticket,
                    title: 'Effortless Registration',
                    text: 'Register instantly, avoid duplicate sign-ups, and cancel anytime before events end.',
                  },
                  {
                    icon: Megaphone,
                    title: 'Official Announcements',
                    text: 'Read pinned urgent updates, academic notices, and event reminders.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Role-Based Admin Control',
                    text: 'Dedicated dashboard to publish events, post notices, and view attendee rosters.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-slate-700/60 bg-slate-900/50 p-3.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Categories</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Find what excites you
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            View all events <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categoryPills.map((cat) => (
            <Link
              key={cat.label}
              to={`/events?category=${encodeURIComponent(cat.label)}`}
              className="campus-card campus-card-hover flex flex-col items-start p-4"
            >
              <span className="font-display text-sm font-bold text-slate-900">{cat.label}</span>
              <span className="mt-1 text-xs text-slate-500">{cat.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming Events preview */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">On the Calendar</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Upcoming Campus Events
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            Browse full schedule <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <SkeletonEventCard />
              <SkeletonEventCard />
              <SkeletonEventCard />
            </div>
          ) : error ? (
            <div className="campus-card border-amber-200 bg-amber-50/70 p-6 text-sm text-amber-900">
              <p className="font-semibold">Live event feed is temporarily unavailable.</p>
              <p className="mt-1 text-amber-800">{error}</p>
            </div>
          ) : events.length === 0 ? (
            <div className="campus-card flex flex-col items-center justify-center px-6 py-12 text-center">
              <Calendar className="h-10 w-10 text-slate-400" />
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                No upcoming events published yet
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                Administrators can publish new events from the Admin Dashboard or load local sample
                events with the seed script.
              </p>
              <Link to="/events" className="btn-secondary mt-5">
                Visit Events Page
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Announcements */}
      <section className="border-t border-slate-200/80 bg-white/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Notice Board
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Latest Announcements
              </h2>
            </div>
            <Link
              to="/announcements"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              All announcements <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {loading ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="campus-card h-40 animate-pulse bg-slate-100 p-5" />
              ))
            ) : error ? (
              <div className="campus-card md:col-span-3 border-amber-200 bg-amber-50/70 p-6 text-sm text-amber-900">
                <p className="font-semibold">Announcements are temporarily unavailable.</p>
                <p className="mt-1 text-amber-800">{error}</p>
              </div>
            ) : announcements.length === 0 ? (
              <div className="campus-card md:col-span-3 p-8 text-center text-sm text-slate-500">
                No announcements posted yet. Check back soon for campus updates.
              </div>
            ) : (
              announcements.map((item) => (
                <Link
                  key={item._id}
                  to="/announcements"
                  className="campus-card campus-card-hover flex flex-col p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getAnnouncementBadgeClass(
                        item.category
                      )}`}
                    >
                      {item.pinned && <Pin className="h-3 w-3" />}
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatRelativeDate(item.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {item.content}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <Users className="mx-auto h-10 w-10 text-teal-400" />
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to get involved on campus?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Register as a student to bookmark your schedule and receive confirmation for every
              workshop, hackathon, and campus gathering.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link to="/register" className="btn-primary px-6 py-3">
                Get Started Free
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-400 hover:text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
