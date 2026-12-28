export const EVENT_CATEGORIES = [
  'All',
  'Technical',
  'Cultural',
  'Sports',
  'Workshop',
  'Seminar',
  'Hackathon',
  'Social',
  'Club',
];

export const FORM_EVENT_CATEGORIES = EVENT_CATEGORIES.filter((c) => c !== 'All');

export const EVENT_STATUSES = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const ACADEMIC_YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
  'Faculty/Staff',
];

export const ANNOUNCEMENT_CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'academic', label: 'Academic' },
  { value: 'event', label: 'Event' },
  { value: 'urgent', label: 'Urgent' },
];

export const getCategoryBadgeClass = (category) => {
  const map = {
    Technical: 'bg-sky-50 text-sky-700 border-sky-200',
    Hackathon: 'bg-teal-50 text-teal-700 border-teal-200',
    Workshop: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Seminar: 'bg-slate-100 text-slate-700 border-slate-200',
    Cultural: 'bg-amber-50 text-amber-800 border-amber-200',
    Sports: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Social: 'bg-rose-50 text-rose-700 border-rose-200',
    Club: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  };
  return map[category] || 'bg-slate-100 text-slate-700 border-slate-200';
};

export const getStatusBadgeClass = (status) => {
  const map = {
    upcoming: 'bg-teal-50 text-teal-700 border-teal-200',
    ongoing: 'bg-amber-50 text-amber-800 border-amber-200',
    completed: 'bg-slate-100 text-slate-600 border-slate-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    registered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
};

export const getAnnouncementBadgeClass = (category) => {
  const map = {
    general: 'bg-slate-100 text-slate-700 border-slate-200',
    academic: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    event: 'bg-teal-50 text-teal-700 border-teal-200',
    urgent: 'bg-amber-50 text-amber-800 border-amber-300',
  };
  return map[category] || 'bg-slate-100 text-slate-700 border-slate-200';
};

export const formatDate = (dateValue, options = {}) => {
  if (!dateValue) return 'TBA';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'TBA';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
};

export const formatDateInput = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export const formatRelativeDate = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDate(dateValue);
};

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ERR_NETWORK') {
    return 'Unable to reach the server. Make sure the backend API is running.';
  }
  return error?.message || fallback;
};

export const getFieldErrors = (error) => {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, item) => {
    if (item?.field && item?.message && !acc[item.field]) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
};

export const DEFAULT_EVENT_GRADIENTS = {
  Technical: 'from-slate-900 via-slate-800 to-sky-900',
  Hackathon: 'from-slate-900 via-teal-900 to-slate-800',
  Workshop: 'from-slate-900 via-indigo-950 to-slate-800',
  Seminar: 'from-slate-800 via-slate-700 to-slate-900',
  Cultural: 'from-amber-900 via-slate-900 to-slate-800',
  Sports: 'from-emerald-900 via-slate-900 to-teal-950',
  Social: 'from-rose-900 via-slate-900 to-slate-800',
  Club: 'from-cyan-900 via-slate-900 to-slate-800',
};
