import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Search, SlidersHorizontal, X } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import EventCard from '../../components/EventCard';
import Pagination from '../../components/Pagination';
import {
  EmptyState,
  ErrorState,
  PageHeader,
  SkeletonEventCard,
} from '../../components/StatusViews';
import { eventsApi } from '../../api/services';
import { EVENT_CATEGORIES, getErrorMessage } from '../../utils/formatters';

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 9, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [category, setCategory] = useState(
    EVENT_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [sort, setSort] = useState('date_asc');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const params = {};
    if (category !== 'All') params.category = category;
    if (debouncedSearch) params.search = debouncedSearch;
    setSearchParams(params, { replace: true });
  }, [category, debouncedSearch, setSearchParams]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort, page, limit: 9 };
      if (category !== 'All') params.category = category;
      if (debouncedSearch) params.search = debouncedSearch;
      if (upcomingOnly) params.upcoming = 'true';

      const { data } = await eventsApi.list(params);
      setEvents(data.data.events || []);
      setPagination(data.data.pagination || { total: 0, page, limit: 9, pages: 1 });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch, upcomingOnly, sort, page]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    setPage(1);
  }, [category, debouncedSearch, upcomingOnly, sort]);

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('All');
    setUpcomingOnly(false);
    setSort('date_asc');
    setPage(1);
  };

  const hasActiveFilters =
    category !== 'All' || Boolean(debouncedSearch) || upcomingOnly || sort !== 'date_asc';

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Campus Calendar"
          title="Discover Events"
          description="Browse workshops, hackathons, seminars, cultural nights, and sports tournaments across campus."
        />

        {/* Search & controls */}
        <div className="campus-card mb-8 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by event title, venue, or organizer..."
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

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={upcomingOnly}
                  onChange={(e) => setUpcomingOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                />
                Upcoming only
              </label>

              <div className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="campus-input w-auto py-2.5 pr-8"
                  aria-label="Sort events"
                >
                  <option value="date_asc">Date: Soonest first</option>
                  <option value="date_desc">Date: Latest first</option>
                  <option value="newest">Recently published</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            {EVENT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                <X className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Results summary & active filter chips */}
        {!loading && !error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-900">{pagination.total || events.length}</span>{' '}
              {(pagination.total || events.length) === 1 ? 'event' : 'events'}
            </p>
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {category !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setCategory('All')}
                    className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                  >
                    Category: {category} <X className="h-3 w-3" />
                  </button>
                )}
                {debouncedSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setDebouncedSearch('');
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    &ldquo;{debouncedSearch}&rdquo; <X className="h-3 w-3" />
                  </button>
                )}
                {upcomingOnly && (
                  <button
                    type="button"
                    onClick={() => setUpcomingOnly(false)}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    Upcoming only <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonEventCard key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load campus events"
            message={error}
            onRetry={fetchEvents}
          />
        ) : events.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No matching events found"
            description="Try clearing your search term or selecting a different category to see more events."
            action={
              hasActiveFilters ? (
                <button type="button" onClick={resetFilters} className="btn-primary">
                  Clear All Filters
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>
    </PublicLayout>
  );
}
