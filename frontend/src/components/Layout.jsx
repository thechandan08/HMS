import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import { Spinner, StatusBadge } from './ui';

// Sidebar is grouped so staff find things the way they think about their day.
const GROUPS = [
  { label: 'Overview', items: [{ to: '/dashboard', label: 'Dashboard', icon: 'dashboard', end: true }] },
  {
    label: 'Clinical',
    items: [
      { to: '/patients', label: 'Patients', icon: 'patients' },
      { to: '/doctors', label: 'Doctors', icon: 'doctors' },
      { to: '/appointments', label: 'Appointments', icon: 'calendar' },
      { to: '/wards', label: 'Wards & Beds', icon: 'bed' },
      { to: '/lab', label: 'Laboratory', icon: 'flask' },
      { to: '/pharmacy', label: 'Pharmacy', icon: 'pill' },
    ],
  },
  {
    label: 'Business',
    items: [
      { to: '/billing', label: 'Billing', icon: 'billing', roles: ['admin', 'receptionist'] },
      { to: '/enquiries', label: 'Enquiries', icon: 'inbox', roles: ['admin', 'receptionist'] },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/staff', label: 'Staff Accounts', icon: 'staff', roles: ['admin'] },
      { to: '/audit', label: 'Audit Logs', icon: 'audit', roles: ['admin'] },
    ],
  },
];

// Guards every page: must be logged in and must hold the right role.
export function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner label="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  const groups = GROUPS
    .map((g) => ({ ...g, items: g.items.filter((n) => !n.roles || n.roles.includes(user.role)) }))
    .filter((g) => g.items.length);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link to="/" className="brand" title="Back to the website">
          <img className="brand-crest" src="/crest.png" alt="" width="40" height="40" />
          <div>
            <strong>ChanduMedics</strong>
            <small>Staff portal</small>
          </div>
        </Link>
        <nav>
          {groups.map((g) => (
            <div className="nav-group" key={g.label}>
              <span className="nav-label">{g.label}</span>
              {g.items.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : '')}>
                  <span className="nav-ico"><Icon name={n.icon} size={17} /></span> {n.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-user">
          <div className="avatar sm">{user.name.charAt(0).toUpperCase()}</div>
          <div><strong>{user.name}</strong><small>{user.role}</small></div>
        </div>
        <button className="logout" onClick={() => logout()}>
          <Icon name="logout" /> Log out
        </button>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <div className="top-left">
            <span className="live-chip"><i /> Live</span>
            <span className="date-chip">{today}</span>
          </div>
          <div className="topbar-right">
            <div className="who">
              <strong>{user.name}</strong>
              <StatusBadge value={user.role} />
            </div>
            <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
          </div>
        </header>
        <main className="content">
          <div className="page-enter" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
