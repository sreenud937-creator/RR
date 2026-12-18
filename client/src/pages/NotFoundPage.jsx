import { Link } from 'react-router-dom';
import { TrainFront, Home, Search } from 'lucide-react';

const NotFoundPage = () => (
  <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
    <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center card-shadow">
      <div className="w-14 h-14 rounded-2xl rail-gradient text-white flex items-center justify-center mx-auto mb-4">
        <TrainFront className="w-7 h-7" />
      </div>
      <span className="text-xs font-extrabold uppercase tracking-widest text-accent-600">
        Error 404
      </span>
      <h1 className="text-2xl font-extrabold text-navy-900 mt-1">Track Not Found</h1>
      <p className="text-sm text-slate-500 mt-2">
        The page you are looking for does not exist or has been moved to another platform.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-sm font-bold inline-flex items-center gap-1.5 transition"
        >
          <Home className="w-4 h-4" /> Go Home
        </Link>
        <Link
          to="/search"
          className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 transition"
        >
          <Search className="w-4 h-4" /> Search Trains
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
