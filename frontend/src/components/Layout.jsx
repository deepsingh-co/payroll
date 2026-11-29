import { useState } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, Users, Briefcase, CheckSquare, CreditCard, Calendar,
  Clock, LogOut, Loader2, TrendingUp, Menu, X, Wallet, Sparkles
} from 'lucide-react';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/teams': 'Teams',
  '/tasks': 'Tasks',
  '/payroll': 'Payroll',
  '/leaves': 'Leaves',
  '/attendance': 'Attendance',
  '/progress': 'Progress',
};

export default function Layout() {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="loading-state" style={{ minHeight: '100vh' }}>
        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
        <p>Preparing your workspace…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={19} /> },
        { name: 'Tasks', path: '/tasks', icon: <CheckSquare size={19} /> },
        { name: 'Progress', path: '/progress', icon: <TrendingUp size={19} /> },
      ],
    },
    {
      label: 'People',
      items: [
        { name: 'Employees', path: '/employees', icon: <Users size={19} />, adminOnly: true },
        { name: 'Teams', path: '/teams', icon: <Briefcase size={19} /> },
        { name: 'Attendance', path: '/attendance', icon: <Clock size={19} /> },
        { name: 'Leaves', path: '/leaves', icon: <Calendar size={19} /> },
      ],
    },
    {
      label: 'Finance',
      items: [
        { name: 'Payroll', path: '/payroll', icon: <CreditCard size={19} /> },
      ],
    },
  ];

  const currentTitle = location.pathname.startsWith('/teams/')
    ? 'Team Workspace'
    : PAGE_TITLES[location.pathname] || 'Workspace';

  const initials = user?.name
    ? user.name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Wallet size={21} />
          </div>
          <div className="brand-text">
            <span className="brand-name">Smart Payroll</span>
            <span className="brand-tagline">HR Workspace</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map(group => {
            const visibleItems = group.items.filter(item => !item.adminOnly || user.role === 'admin');
            if (visibleItems.length === 0) return null;

            return (
              <div className="nav-group" key={group.label}>
                <div className="nav-group-label">{group.label}</div>
                {visibleItems.map(item => {
                  const isActive = location.pathname === item.path
                    || (item.path !== '/' && location.pathname.startsWith(item.path));

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="avatar">{initials}</div>
            <div className="user-meta">
              <p className="user-name">{user?.name || 'User'}</p>
              <p className="user-role">{user?.role || 'Employee'}</p>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <button
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        aria-label="Close navigation menu"
        onClick={() => setSidebarOpen(false)}
      />

      <main className="main-content">
        <div className="top-bar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(open => !open)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="topbar-heading">
              <span className="topbar-title">{currentTitle}</span>
              <span className="topbar-date">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                })}
              </span>
            </div>
          </div>

          <div className="topbar-actions">
            {user.role === 'admin' && (
              <span className="status-pill topbar-status">
                <span className="status-dot" />
                Auto-payroll active
              </span>
            )}
            <span className="status-pill topbar-status">
              <Sparkles size={13} color="var(--primary)" />
              {user.role === 'admin' ? 'Admin access' : 'Employee access'}
            </span>
            <div className="avatar avatar-sm" title={user?.name}>{initials}</div>
          </div>
        </div>

        <div className="page-wrapper">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
