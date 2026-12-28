import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, MapPin, Ticket, X } from 'lucide-react';
import { adminApi } from '../api/services';
import { formatDate, getCategoryBadgeClass, getErrorMessage, getStatusBadgeClass } from '../utils/formatters';
import { ErrorState, LoadingSpinner } from './StatusViews';

export default function StudentRegistrationsModal({ studentId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!studentId) return;
    let active = true;
    setLoading(true);
    setError('');
    adminApi
      .studentRegistrations(studentId)
      .then((res) => {
        if (active) setData(res.data.data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [studentId]);

  if (!studentId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {data?.student?.name || 'Student Registrations'}
            </h2>
            {data?.student?.email && (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Mail className="h-3 w-3" />
                {data.student.email}
                {data.student.studentId ? ` • ${data.student.studentId}` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close student history"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : error ? (
            <ErrorState title="Could not load history" message={error} />
          ) : data?.registrations?.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              <Ticket className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              This student has not registered for any events yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data.registrations.map((reg) => (
                <div
                  key={reg._id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getCategoryBadgeClass(
                          reg.event.category
                        )}`}
                      >
                        {reg.event.category}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${getStatusBadgeClass(
                          reg.status
                        )}`}
                      >
                        {reg.status}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatDate(reg.registeredAt)}
                    </span>
                  </div>
                  <Link
                    to={`/admin/events/${reg.event._id}/registrations`}
                    onClick={onClose}
                    className="mt-2 block font-display text-sm font-bold text-slate-900 hover:text-teal-700"
                  >
                    {reg.event.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-teal-600" />
                      {formatDate(reg.event.date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-teal-600" />
                      {reg.event.venue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
