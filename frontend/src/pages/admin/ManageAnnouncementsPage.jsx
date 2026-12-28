import { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  Loader2,
  Megaphone,
  Pin,
  PlusCircle,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import ConfirmModal from '../../components/ConfirmModal';
import { EmptyState, ErrorState, PageHeader, PageLoader } from '../../components/StatusViews';
import { announcementsApi, eventsApi } from '../../api/services';
import {
  ANNOUNCEMENT_CATEGORIES,
  formatDate,
  formatRelativeDate,
  getAnnouncementBadgeClass,
  getErrorMessage,
} from '../../utils/formatters';

const emptyForm = {
  title: '',
  content: '',
  category: 'general',
  pinned: false,
  event: '',
};

export default function ManageAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [anRes, evRes] = await Promise.all([
        announcementsApi.list({ limit: 100 }),
        eventsApi.list({ limit: 100, sort: 'date_desc' }),
      ]);
      setAnnouncements(anRes.data.data.announcements || []);
      setEvents(evRes.data.data.events || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      content: item.content || '',
      category: item.category || 'general',
      pinned: Boolean(item.pinned),
      event: item.event?._id || '',
    });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        event: form.event || null,
      };
      if (editingId) {
        await announcementsApi.update(editingId, payload);
        toast.success('Announcement updated.');
      } else {
        await announcementsApi.create(payload);
        toast.success('Announcement published!');
      }
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (item) => {
    try {
      await announcementsApi.update(item._id, { pinned: !item.pinned });
      toast.success(item.pinned ? 'Announcement unpinned.' : 'Announcement pinned to top.');
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { data } = await announcementsApi.remove(toDelete._id);
      toast.success(data.message || 'Announcement deleted.');
      setToDelete(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout role="admin">
      <PageHeader
        eyebrow="Campus Notice Board"
        title="Manage Announcements"
        description="Publish official updates, pin urgent notices, and link announcements to events."
        actions={
          !formOpen && (
            <button type="button" onClick={openCreate} className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              New Announcement
            </button>
          )
        }
      />

      {/* Create / Edit form panel */}
      {formOpen && (
        <section className="campus-card mb-8 border-teal-200 p-6 sm:p-7">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {editingId ? 'Edit Announcement' : 'Publish New Announcement'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="campus-label">
                Title *
              </label>
              <input
                id="title"
                type="text"
                required
                minLength={3}
                maxLength={140}
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Room Change for Design Systems Workshop"
                className="campus-input"
              />
            </div>

            <div>
              <label htmlFor="content" className="campus-label">
                Message *
              </label>
              <textarea
                id="content"
                rows={4}
                required
                minLength={10}
                maxLength={3000}
                value={form.content}
                onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="Write the announcement details clearly for students..."
                className="campus-input"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className="campus-label">
                  Category
                </label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="campus-input"
                >
                  {ANNOUNCEMENT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="event" className="campus-label">
                  Link to Event (optional)
                </label>
                <select
                  id="event"
                  value={form.event}
                  onChange={(e) => setForm((prev) => ({ ...prev, event: e.target.value }))}
                  className="campus-input"
                >
                  <option value="">No linked event</option>
                  {events.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm font-medium text-amber-900">
              <input
                type="checkbox"
                checked={form.pinned}
                onChange={(e) => setForm((prev) => ({ ...prev, pinned: e.target.checked }))}
                className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-600"
              />
              Pin this announcement to the top of the notice board
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? 'Save Changes' : 'Publish Announcement'}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <PageLoader message="Loading announcements..." />
      ) : error ? (
        <ErrorState title="Could not load announcements" message={error} onRetry={loadData} />
      ) : announcements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements yet"
          description="Publish your first notice so students stay informed about campus updates."
          action={
            <button type="button" onClick={openCreate} className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Publish Announcement
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {announcements.map((item) => (
            <article
              key={item._id}
              className={`campus-card p-5 sm:p-6 ${
                item.pinned ? 'border-amber-300/80 ring-1 ring-amber-200/70' : ''
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getAnnouncementBadgeClass(
                        item.category
                      )}`}
                    >
                      {item.category}
                    </span>
                    {item.pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        <Pin className="h-3 w-3" />
                        Pinned
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      {formatRelativeDate(item.createdAt)} • {formatDate(item.createdAt)}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {item.content}
                  </p>
                  {item.event && (
                    <p className="mt-3 text-xs font-medium text-teal-700">
                      Linked Event: {item.event.title}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(item)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      item.pinned
                        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    {item.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete announcement?"
        message={
          toDelete
            ? `Are you sure you want to permanently remove "${toDelete.title}"?`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </DashboardLayout>
  );
}
