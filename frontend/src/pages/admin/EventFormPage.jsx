import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import EventCard from '../../components/EventCard';
import { ErrorState, PageHeader, PageLoader } from '../../components/StatusViews';
import { eventsApi } from '../../api/services';
import {
  EVENT_STATUSES,
  FORM_EVENT_CATEGORIES,
  formatDateInput,
  getErrorMessage,
  getFieldErrors,
} from '../../utils/formatters';

const emptyForm = {
  title: '',
  description: '',
  category: 'Technical',
  date: '',
  startTime: '',
  endTime: '',
  venue: '',
  organizer: '',
  capacity: 50,
  registrationDeadline: '',
  imageUrl: '',
  status: 'upcoming',
  featured: false,
};

export default function EventFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const cloneFrom = !isEditing ? location.state?.cloneFrom : null;

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!isDirty || submitting) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty, submitting]);

  useEffect(() => {
    if (!isEditing) {
      if (cloneFrom) {
        setForm({
          title: `${cloneFrom.title} (Copy)`,
          description: cloneFrom.description || '',
          category: cloneFrom.category || 'Technical',
          date: '',
          startTime: cloneFrom.startTime || '',
          endTime: cloneFrom.endTime || '',
          venue: cloneFrom.venue || '',
          organizer: cloneFrom.organizer || '',
          capacity: cloneFrom.capacity ?? 50,
          registrationDeadline: '',
          imageUrl: cloneFrom.imageUrl || '',
          status: 'upcoming',
          featured: Boolean(cloneFrom.featured),
        });
      } else {
        setForm(emptyForm);
      }
      setLoading(false);
      return;
    }

    let active = true;
    const loadEvent = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await eventsApi.getById(id);
        if (!active) return;
        const ev = data.data.event;
        setForm({
          title: ev.title || '',
          description: ev.description || '',
          category: ev.category || 'Technical',
          date: formatDateInput(ev.date),
          startTime: ev.startTime || '',
          endTime: ev.endTime || '',
          venue: ev.venue || '',
          organizer: ev.organizer || '',
          capacity: ev.capacity ?? 50,
          registrationDeadline: formatDateInput(ev.registrationDeadline),
          imageUrl: ev.imageUrl || '',
          status: ev.status || 'upcoming',
          featured: Boolean(ev.featured),
        });
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadEvent();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setIsDirty(true);
    setFieldErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    try {
      const payload = {
        ...form,
        capacity: Number(form.capacity),
        registrationDeadline: form.registrationDeadline || null,
        imageUrl: form.imageUrl.trim(),
      };
      if (isEditing) {
        await eventsApi.update(id, payload);
        toast.success('Event updated successfully!');
      } else {
        await eventsApi.create(payload);
        toast.success('Event published successfully!');
      }
      setIsDirty(false);
      navigate('/admin/events');
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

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

      <PageHeader
        eyebrow={isEditing ? 'Edit Event' : 'New Event'}
        title={isEditing ? 'Update Event Details' : 'Create a New Event'}
        description="Fill in the schedule, venue, capacity, and description for students."
      />

      {loading ? (
        <PageLoader message="Loading event details..." />
      ) : error ? (
        <ErrorState title="Could not load event" message={error} />
      ) : (
        <form onSubmit={handleSubmit} className="campus-card space-y-6 p-6 sm:p-8">
          {Object.keys(fieldErrors).length > 0 && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <p className="font-semibold">Please fix the following fields:</p>
              <ul className="mt-1 list-disc pl-5 text-xs space-y-0.5">
                {Object.entries(fieldErrors).map(([field, msg]) => (
                  <li key={field}>
                    <span className="font-semibold capitalize">{field}:</span> {msg}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="campus-label">
                Event Title *
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Full-Stack Web Bootcamp"
                className="campus-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="description" className="campus-label">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                rows={5}
                required
                minLength={15}
                maxLength={3000}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe what students will learn or experience, prerequisites, and agenda..."
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="category" className="campus-label">
                Category *
              </label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="campus-input"
              >
                {FORM_EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="status" className="campus-label">
                Status *
              </label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className="campus-input"
              >
                {EVENT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="date" className="campus-label">
                Event Date *
              </label>
              <input
                id="date"
                name="date"
                type="date"
                required
                value={form.date}
                onChange={handleChange}
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="registrationDeadline" className="campus-label">
                Registration Deadline
              </label>
              <input
                id="registrationDeadline"
                name="registrationDeadline"
                type="date"
                value={form.registrationDeadline}
                onChange={handleChange}
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="startTime" className="campus-label">
                Start Time *
              </label>
              <input
                id="startTime"
                name="startTime"
                type="text"
                required
                value={form.startTime}
                onChange={handleChange}
                placeholder="e.g. 10:00 AM"
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="endTime" className="campus-label">
                End Time
              </label>
              <input
                id="endTime"
                name="endTime"
                type="text"
                value={form.endTime}
                onChange={handleChange}
                placeholder="e.g. 01:00 PM"
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="venue" className="campus-label">
                Venue *
              </label>
              <input
                id="venue"
                name="venue"
                type="text"
                required
                value={form.venue}
                onChange={handleChange}
                placeholder="e.g. Main Auditorium, Block A"
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="organizer" className="campus-label">
                Organizer / Club *
              </label>
              <input
                id="organizer"
                name="organizer"
                type="text"
                required
                value={form.organizer}
                onChange={handleChange}
                placeholder="e.g. Computer Science Society"
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="capacity" className="campus-label">
                Seat Capacity *
              </label>
              <input
                id="capacity"
                name="capacity"
                type="number"
                required
                min={1}
                max={10000}
                value={form.capacity}
                onChange={handleChange}
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="imageUrl" className="campus-label">
                Cover Image URL (optional)
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="campus-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  name="featured"
                  checked={form.featured}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                />
                Feature this event prominently on the platform
              </label>
            </div>
          </div>

          {form.imageUrl && (
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <p className="bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-500">
                Cover Image Preview
              </p>
              <img
                src={form.imageUrl}
                alt="Preview"
                className="h-48 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}

          {form.title.trim().length > 0 && (
            <div className="border-t border-slate-100 pt-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Live Card Preview
              </p>
              <div className="max-w-sm pointer-events-none">
                <EventCard
                  event={{
                    _id: id || 'preview',
                    title: form.title || 'Event Title',
                    description: form.description || 'Event description preview...',
                    category: form.category,
                    date: form.date || new Date().toISOString(),
                    startTime: form.startTime || '10:00 AM',
                    venue: form.venue || 'Campus Venue',
                    organizer: form.organizer || 'Campus Club',
                    capacity: Number(form.capacity) || 50,
                    registrationCount: 0,
                    seatsLeft: Number(form.capacity) || 50,
                    imageUrl: form.imageUrl.trim(),
                    status: form.status,
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link to="/admin/events" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="btn-primary px-6">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditing ? 'Update Event' : 'Publish Event'}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
