import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { healthApi } from '../api/services';

export default function Footer() {
  const year = new Date().getFullYear();
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    healthApi
      .check()
      .then((res) => {
        if (!active) return;
        setApiStatus(res.data?.database === 'connected' ? 'healthy' : 'degraded');
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const statusMeta = {
    checking: { dot: 'bg-slate-500', label: 'Checking API...' },
    healthy: { dot: 'bg-emerald-400', label: 'API Online' },
    degraded: { dot: 'bg-amber-400', label: 'API Degraded' },
    offline: { dot: 'bg-rose-400', label: 'API Offline' },
  }[apiStatus];

  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 ring-1 ring-teal-500/30">
                <Calendar className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                Campus<span className="text-teal-400">Connect</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              One central hub for college events, workshops, club meetups, and official
              announcements. Discover what is happening on campus and reserve your seat in seconds.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-teal-400" />
                Student Activity Center
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-teal-400" />
                events@campusconnect.edu
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/events" className="text-slate-400 transition-colors hover:text-teal-300">
                  Upcoming Events
                </Link>
              </li>
              <li>
                <Link
                  to="/announcements"
                  className="text-slate-400 transition-colors hover:text-teal-300"
                >
                  Announcements
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-400 transition-colors hover:text-teal-300">
                  Create Student Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Portals</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-teal-300"
                >
                  Student Login <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-teal-300"
                >
                  Admin Portal <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} CampusConnect. Built with React, Express, and MongoDB.</p>
          <span
            className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1 text-[11px] font-medium text-slate-300"
            title="Live backend connectivity check"
          >
            <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} />
            {statusMeta.label}
          </span>
        </div>
      </div>
    </footer>
  );
}
