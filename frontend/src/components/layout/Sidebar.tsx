import { NavLink } from 'react-router';

const LINK_BASE = 'block rounded-md px-3 py-2 text-sm font-medium';
const LINK_ACTIVE = 'bg-slate-900 text-white';
const LINK_INACTIVE = 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';

export function Sidebar() {
  return (
    <aside className="w-48 shrink-0 border-r border-slate-200 bg-white p-4">
      <nav className="space-y-1">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `${LINK_BASE} ${isActive ? LINK_ACTIVE : LINK_INACTIVE}`}
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/tasks"
          className={({ isActive }) => `${LINK_BASE} ${isActive ? LINK_ACTIVE : LINK_INACTIVE}`}
        >
          Tasks
        </NavLink>
      </nav>
    </aside>
  );
}
