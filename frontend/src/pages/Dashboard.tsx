import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useHealthCheck } from '../hooks/useHealthCheck';

export function Dashboard() {
  const { data, isLoading, isError } = useHealthCheck();

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>

      <div className="mt-4">
        {isLoading && <LoadingSpinner label="Checking API connection…" />}
        {isError && <ErrorMessage message="Could not reach the API. Is the backend running?" />}
        {data && (
          <p className="text-sm text-slate-600">
            API status: <span className="font-medium">{data.status}</span> · DB:{' '}
            <span className="font-medium">{data.db}</span>
          </p>
        )}
      </div>
    </div>
  );
}
