import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { ErrorMessage } from './ErrorMessage';
import { LoadingSpinner } from './LoadingSpinner';

export function ProtectedRoute() {
  const { user, isLoading, authError } = useAuth();

  if (isLoading) {
    return <LoadingSpinner label="Checking your session…" />;
  }

  if (authError) {
    return <ErrorMessage message="Could not verify your session. Is the backend running?" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
