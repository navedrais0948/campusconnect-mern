import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import {
  DEFAULT_EVENT_GRADIENTS,
  formatDate,
  getCategoryBadgeClass,
  getStatusBadgeClass,
} from '../utils/formatters';

export default function EventCard({ event }) {
  const [imgFailed, setImgFailed] = useState(false);
  const gradient =
    DEFAULT_EVENT_GRADIENTS[event.category] || 'from-slate-900 via-slate-800 to-teal-900';
  const regCount = event.registrationCount ?? 0;
  const capacity = event.capacity || 1;
  const fillPct = Math.min(100, Math.round((regCount / capacity) * 100));

  return (
    <Link
      to={`/events/${event._id}`}
      className="campus-card campus-card-hover group flex h-full flex-col overflow-hidden"
    >
      {/* Visual header */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-900">
        {event.imageUrl && !imgFailed ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className={`flex h-full w-full items-end bg-gradient-to-br ${gradient} p-5`}>
            <span className="font-display text-3xl font-extrabold tracking-tight text-white/20">
              {event.category}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${getCategoryBadgeClass(
              event.category
            )}`}
          >
            {event.category}
          </span>
          {event.status && event.status !== 'upcoming' && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                event.status
              )}`}
            >
              {event.status}
            </span>
          )}
        </div>

        {event.isRegistered && (
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Registered
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950/55 px-2.5 py-1 backdrop-blur-xs">
            <Calendar className="h-3.5 w-3.5 text-teal-300" />
            {formatDate(event.date)}
          </span>
          {event.startTime && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/55 px-2 py-1 backdrop-blur-xs">
              <Clock className="h-3 w-3 text-teal-300" />
              {event.startTime}
            </span>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-teal-700 transition-colors">
          {event.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {event.description}
        </p>

        <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
          <span className="truncate">{event.venue}</span>
        </div>

        {/* Capacity bar */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-medium">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              {regCount} / {capacity} registered
            </span>
            <span
              className={`font-semibold ${
                event.isFull ? 'text-rose-600' : fillPct >= 80 ? 'text-amber-600' : 'text-teal-700'
              }`}
            >
              {event.isFull ? 'Full' : `${event.seatsLeft ?? capacity - regCount} left`}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                event.isFull ? 'bg-rose-500' : fillPct >= 80 ? 'bg-amber-500' : 'bg-teal-600'
              }`}
              style={{ width: `${fillPct}%` }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-900">
            <span className="truncate text-slate-500 font-normal">By {event.organizer}</span>
            <span className="inline-flex items-center gap-1 text-teal-700 group-hover:translate-x-0.5 transition-transform">
              Details <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
