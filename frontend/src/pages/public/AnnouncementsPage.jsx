import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Megaphone, Pin, Search, X, ArrowRight } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import { EmptyState, ErrorState, PageHeader } from '../../components/StatusViews';
import { announcementsApi } from '../../api/services';
import {
  ANNOUNCEMENT_CATEGORIES,
  formatDate,
  formatRelativeDate,
  getAnnouncementBadgeClass,
  getErrorMessage,
} from '../../utils/formatters';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (debouncedSearch) params.search = debouncedSearch;
      const { data } = await announcementsApi.list(params);
      setAnnouncements(data.data.announcements || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Campus Notice Board"
          title="Announcements"
          description="Official updates, event reminders, academic notices, and urgent alerts from campus administrators."
        />

        {/* Filters */}
        <div className="campus-card mb-8 p-4 sm:p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search announcements..."
              className="campus-input pl-10 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === 'all'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              All
            </button>
            {ANNOUNCEMENT_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  category === cat.value
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="campus-card h-36 animate-pulse bg-slate-100 p-6" />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Could not load announcements"
            message={error}
            onRetry={fetchAnnouncements}
          />
        ) : announcements.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="No announcements found"
            description="There are no announcements matching your filter right now."
          />
        ) : (
          <div className="space-y-4">
            {announcements.map((item) => (
              <article
                key={item._id}
                className={`campus-card p-6 transition-all ${
                  item.pinned ? 'border-amber-300/80 ring-1 ring-amber-200/70' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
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
                  </div>
                  <span className="text-xs font-medium text-slate-400">
                    {formatRelativeDate(item.createdAt)} • {formatDate(item.createdAt)}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-bold text-slate-900">{item.title}</h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-7 text-slate-700">
                  {item.content}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>Posted by {item.createdBy?.name || 'Campus Admin'}</span>
                  {item.event && (
                    <Link
                      to={`/events/${item.event._id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 font-semibold text-teal-800 transition-colors hover:bg-teal-100"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {item.event.title}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
