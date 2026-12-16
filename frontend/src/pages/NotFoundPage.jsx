import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SEO from '../components/SEO';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <SEO
        title="Page Not Found"
        description="The page you requested could not be found on NARULACARS."
        noindex
      />
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">Page Not Found</h1>
      <p className="mt-2 text-sm text-neutral-500">
        The vehicle or page you are looking for may have been sold or moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/cars"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-600"
        >
          Browse Available Cars
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-900 hover:border-neutral-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back Home
        </Link>
      </div>
    </div>
  );
}
