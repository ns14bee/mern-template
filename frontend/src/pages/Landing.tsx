import { Navigate, Link } from 'react-router';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

export function Landing() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner label="Loading…" />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">
        A MERN starting point with the boring parts done
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-slate-500">
        JWT auth, validation, error handling, and Docker already wired up — so you can focus on the
        actual problem, not the setup.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link
          to="/register"
          className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white"
        >
          Get Started
        </Link>
        <Link
          to="/login"
          className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700"
        >
          Login
        </Link>
      </div>
    </div>
  );
}
