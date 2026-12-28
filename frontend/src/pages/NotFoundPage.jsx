import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-teal-400">
          <Compass className="h-8 w-8" />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-wider text-teal-700">404 Error</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link to="/events" className="btn-secondary">
            Browse Events
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
