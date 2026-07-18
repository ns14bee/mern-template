import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth';

export function NotFound() {
  const { user } = useAuth();

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
      <p className="text-sm font-semibold text-slate-400">404</p>
      <h1 className="mt-2 text-xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">The page you're looking for doesn't exist.</p>
      <Link
        to={user ? '/dashboard' : '/'}
        className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
      >
        {user ? 'Back to Dashboard' : 'Back to Home'}
      </Link>
    </div>
  );
}
