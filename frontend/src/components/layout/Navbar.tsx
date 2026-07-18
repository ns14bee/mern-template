import { Link } from 'react-router';
import { useAuth } from '../../hooks/useAuth';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link to="/dashboard" className="font-semibold text-slate-900">
          MERN Template
        </Link>
        <div className="flex items-center gap-4 text-sm text-slate-600">
          {user ? (
            <>
              <Link to="/dashboard" className="hover:text-slate-900">
                Dashboard
              </Link>
              <Link to="/tasks" className="hover:text-slate-900">
                Tasks
              </Link>
              <span className="text-slate-400">{user.name}</span>
              <button type="button" onClick={logout} className="hover:text-slate-900">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-slate-900">
                Login
              </Link>
              <Link to="/register" className="hover:text-slate-900">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
