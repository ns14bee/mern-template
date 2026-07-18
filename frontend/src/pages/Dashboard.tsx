import { useHealthCheck } from '../hooks/useHealthCheck';

export function Dashboard() {
  const { data, isLoading, isError } = useHealthCheck();

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>

      <div className="mt-4 text-sm">
        {isLoading && <p className="text-slate-500">Checking API connection…</p>}
        {isError && (
          <p className="text-red-600">Could not reach the API. Is the backend running?</p>
        )}
        {data && (
          <p className="text-slate-600">
            API status: <span className="font-medium">{data.status}</span> · DB:{' '}
            <span className="font-medium">{data.db}</span>
          </p>
        )}
      </div>
    </div>
  );
}
