import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Search } from 'lucide-react';
import NotFoundIllustration from '../../components/illustrations/NotFoundIllustration';

/**
 * Page 21: Branded Custom 404 Not Found page with quick catalog search recovery.
 */
export default function NotFoundPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/browse?q=${encodeURIComponent(query.trim())}` : '/browse');
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <NotFoundIllustration />

      <h1 className="mt-4 font-display text-3xl font-extrabold text-[#0F172A] sm:text-4xl dark:text-white">
        Looks like this page is lost too!
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        The campus portal route you tried to open doesn&apos;t exist or moved. Search lost and
        found items directly or head back home.
      </p>

      <form onSubmit={handleSearch} className="mt-6 flex w-full max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lost or found items..."
            className="input-field pl-10"
          />
        </div>
        <button type="submit" className="btn-primary">
          Search
        </button>
      </form>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-secondary">
          <Home className="h-4 w-4" />
          Go to Homepage
        </Link>
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Previous Page
        </button>
      </div>
    </div>
  );
}
