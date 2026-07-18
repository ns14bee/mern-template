import { Link } from 'react-router';

export function Navbar() {
  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link to="/dashboard" className="font-semibold text-slate-900">
          MERN Template
        </Link>
        <div className="flex gap-4 text-sm text-slate-600">
          <Link to="/dashboard" className="hover:text-slate-900">
            Dashboard
          </Link>
          <Link to="/tasks" className="hover:text-slate-900">
            Tasks
          </Link>
          <Link to="/login" className="hover:text-slate-900">
            Login
          </Link>
          <Link to="/register" className="hover:text-slate-900">
            Register
          </Link>
        </div>
      </div>
    </nav>
  );
}
