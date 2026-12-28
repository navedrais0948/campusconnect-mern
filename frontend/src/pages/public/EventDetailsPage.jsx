import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Users,
  UserCheck,
  AlertCircle,
  Edit3,
  Building2,
  CalendarPlus,
  Share2,
  Megaphone,
  Pin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PublicLayout from '../../components/PublicLayout';
import ConfirmModal from '../../components/ConfirmModal';
import EventCard from '../../components/EventCard';
import { ErrorState, PageLoader } from '../../components/StatusViews';
import { announcementsApi, eventsApi, registrationsApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { downloadEventIcs } from '../../utils/calendar';
import {
  DEFAULT_EVENT_GRADIENTS,
  formatDate,
  formatRelativeDate,
  getAnnouncementBadgeClass,
  getCategoryBadgeClass,
  getErrorMessage,
  getStatusBadgeClass,
} from '../../utils/formatters';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isStudent } = useAuth();

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [linkedAnnouncements, setLinkedAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const fetchEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setImgFailed(false);
      const { data } = await eventsApi.getById(id);
      setEvent(data.data.event);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  useEffect(() => {
    if (!event?.category || !event?._id) return;
    let active = true;
    eventsApi
      .list({ category: event.category, upcoming: 'true', limit: 4 })
      .then(({ data }) => {
        if (!active) return;
        const list = (data.data.events || []).filter((e) => e._id !== event._id).slice(0, 3);
        setRelatedEvents(list);
      })
      .catch(() => {
        if (active) setRelatedEvents([]);
      });
    announcementsApi
      .list({ event: event._id, limit: 5 })
      .then(({ data }) => {
        if (!active) return;
        setLinkedAnnouncements(data.data.announcements || []);
      })
      .catch(() => {
        if (active) setLinkedAnnouncements([]);
      });
    return () => {
      active = false;
    };
  }, [event?.category, event?._id]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast('Please log in as a student to register for events.', { icon: '🔐' });
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await registrationsApi.register(event._id);
      toast.success(data.message || 'Registered successfully!');
      await fetchEvent();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!event?.userRegistrationId) return;
    setSubmitting(true);
    try {
      const { data } = await registrationsApi.cancel(event.userRegistrationId);
      toast.success(data.message || 'Registration cancelled.');
      setConfirmCancelOpen(false);
      await fetchEvent();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PublicLayout>
        <PageLoader message="Loading event details..." />
      </PublicLayout>
    );
  }

  if (error || !event) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <Link
            to="/events"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Events
          </Link>
          <ErrorState title="Event unavailable" message={error || 'Event not found.'} onRetry={fetchEvent} />
        </div>
      </PublicLayout>
    );
  }

  const deadlinePassed =
    event.registrationDeadline && new Date(event.registrationDeadline) < new Date();
  const registrationClosed =
    event.status === 'cancelled' || event.status === 'completed' || deadlinePassed;
  const regCount = event.registrationCount ?? 0;
  const capacity = event.capacity || 1;
  const fillPct = Math.min(100, Math.round((regCount / capacity) * 100));
  const gradient =
    DEFAULT_EVENT_GRADIENTS[event.category] || 'from-slate-900 via-slate-800 to-teal-900';

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/events"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left main column */}
          <div className="space-y-6 lg:col-span-8">
            <div className="campus-card overflow-hidden">
              <div className="relative h-64 w-full bg-slate-900 sm:h-80">
                {event.imageUrl && !imgFailed ? (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="h-full w-full object-cover"
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className={`flex h-full w-full items-end bg-gradient-to-br ${gradient} p-8`}>
                    <span className="font-display text-5xl font-extrabold text-white/15">
                      {event.category}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${getCategoryBadgeClass(
                      event.category
                    )}`}
                  >
                    {event.category}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusBadgeClass(
                      event.status
                    )}`}
                  >
                    {event.status}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {event.title}
                </h1>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-teal-600" />
                    Organized by <strong className="font-semibold text-slate-800">{event.organizer}</strong>
                  </span>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">About This Event</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">
                    {event.description}
                  </p>
                </div>
              </div>
            </div>

            {linkedAnnouncements.length > 0 && (
              <section className="campus-card p-6 sm:p-8">
                <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Megaphone className="h-5 w-5 text-amber-600" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Event Announcements
                  </h2>
                </div>
                <div className="space-y-3">
                  {linkedAnnouncements.map((item) => (
                    <article
                      key={item._id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${getAnnouncementBadgeClass(
                            item.category
                          )}`}
                        >
                          {item.pinned && <Pin className="h-2.5 w-2.5" />}
                          {item.category}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatRelativeDate(item.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-sm font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                        {item.content}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right sticky action card */}
          <aside className="lg:col-span-4">
            <div className="campus-card sticky top-24 p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Event Schedule</h2>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Date
                    </dt>
                    <dd className="font-semibold text-slate-900">
                      {formatDate(event.date, { weekday: 'long' })}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Time
                    </dt>
                    <dd className="font-semibold text-slate-900">
                      {event.startTime}
                      {event.endTime ? ` — ${event.endTime}` : ''}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Venue
                    </dt>
                    <dd className="font-semibold text-slate-900">{event.venue}</dd>
                  </div>
                </div>

                {event.registrationDeadline && (
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        deadlinePassed ? 'text-rose-500' : 'text-amber-600'
                      }`}
                    />
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Registration Deadline
                      </dt>
                      <dd
                        className={`font-semibold ${
                          deadlinePassed ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {formatDate(event.registrationDeadline)}
                        {deadlinePassed && ' (Closed)'}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>

              {/* Capacity meter */}
              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    Seats Filled
                  </span>
                  <span className="font-bold text-slate-900">
                    {regCount} / {capacity}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      event.isFull ? 'bg-rose-500' : fillPct >= 80 ? 'bg-amber-500' : 'bg-teal-600'
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {event.isFull
                    ? 'All seats have been reserved.'
                    : `${event.seatsLeft} seat${event.seatsLeft === 1 ? '' : 's'} remaining.`}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-6 space-y-2.5">
                {isAdmin ? (
                  <>
                    <Link to={`/admin/events/${event._id}/edit`} className="btn-dark w-full">
                      <Edit3 className="h-4 w-4" />
                      Edit Event
                    </Link>
                    <Link
                      to={`/admin/events/${event._id}/registrations`}
                      className="btn-secondary w-full"
                    >
                      <UserCheck className="h-4 w-4" />
                      View Registrations ({regCount})
                    </Link>
                  </>
                ) : event.isRegistered ? (
                  <>
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      You are registered
                    </div>
                    {event.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelOpen(true)}
                        disabled={submitting}
                        className="btn-secondary w-full text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                      >
                        Cancel Registration
                      </button>
                    )}
                    <Link
                      to="/student/registrations"
                      className="block text-center text-xs font-semibold text-teal-700 hover:underline pt-1"
                    >
                      View all my registrations
                    </Link>
                  </>
                ) : registrationClosed ? (
                  <button type="button" disabled className="btn-secondary w-full opacity-75">
                    {event.status === 'cancelled'
                      ? 'Event Cancelled'
                      : event.status === 'completed'
                      ? 'Event Completed'
                      : 'Registration Closed'}
                  </button>
                ) : event.isFull ? (
                  <button type="button" disabled className="btn-secondary w-full opacity-75">
                    Event is Full
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRegister}
                    disabled={submitting}
                    className="btn-primary w-full py-3"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isStudent ? 'Register for Event' : 'Log In & Register'}
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      downloadEventIcs(event);
                      toast.success('Calendar file downloaded (.ics).');
                    }}
                    className="btn-secondary py-2 text-xs"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Add to Calendar
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(window.location.href);
                        toast.success('Event link copied to clipboard!');
                      } catch {
                        toast.error('Could not copy link. Copy the URL from your browser.');
                      }
                    }}
                    className="btn-secondary py-2 text-xs"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share Link
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {relatedEvents.length > 0 && (
          <section className="mt-12 border-t border-slate-200/80 pt-10">
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              More {event.category} Events
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Other upcoming events you might be interested in.
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedEvents.map((item) => (
                <EventCard key={item._id} event={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <ConfirmModal
        open={confirmCancelOpen}
        title="Cancel registration?"
        message={`Are you sure you want to give up your seat for "${event.title}"? You can re-register later if seats remain open.`}
        confirmLabel="Yes, Cancel Seat"
        cancelLabel="Keep Registration"
        variant="danger"
        loading={submitting}
        onConfirm={handleCancelRegistration}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </PublicLayout>
  );
}
