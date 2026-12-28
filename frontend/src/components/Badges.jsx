import {
  getAnnouncementBadgeClass,
  getCategoryBadgeClass,
  getStatusBadgeClass,
} from '../utils/formatters';

export function CategoryBadge({ category, className = '' }) {
  if (!category) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClass(
        category
      )} ${className}`}
    >
      {category}
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  if (!status) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
        status
      )} ${className}`}
    >
      {status}
    </span>
  );
}

export function AnnouncementBadge({ category, className = '' }) {
  if (!category) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getAnnouncementBadgeClass(
        category
      )} ${className}`}
    >
      {category}
    </span>
  );
}
