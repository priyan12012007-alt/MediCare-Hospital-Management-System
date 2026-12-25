import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  FileText,
  HeartPulse,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

const ADMIN_TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { key: 'patients', label: 'Patients', icon: Users },
  { key: 'doctors', label: 'Doctors', icon: Stethoscope },
  { key: 'records', label: 'Medical Records', icon: FileText },
];

const AdminLayout = ({ activeTab, onTabChange, title, subtitle, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { adminUser, logoutAdmin } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="portal-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`portal-sidebar admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/admin/dashboard" className="brand-logo" onClick={() => setSidebarOpen(false)}>
            <div className="brand-badge admin-brand-badge">
              <HeartPulse size={20} />
            </div>
            <div>
              <span>MediCare</span>
              <span className="brand-subtext admin-subtext">Admin Portal</span>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-toggle-btn"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-role-card">
          <ShieldCheck size={16} />
          <div>
            <strong>{adminUser?.name || 'Administrator'}</strong>
            <span>{adminUser?.department || 'Hospital Administration'}</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Admin Portal Sidebar">
          {ADMIN_TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`sidebar-link admin-sidebar-link ${activeTab === key ? 'active' : ''}`}
              onClick={() => {
                onTabChange(key);
                setSidebarOpen(false);
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <Link
            to="/"
            className="sidebar-link"
            onClick={() => setSidebarOpen(false)}
          >
            <Home size={18} />
            <span>Back to Home</span>
          </Link>
          <button
            type="button"
            className="sidebar-link"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: '#b91c1c',
              textAlign: 'left',
              width: '100%',
            }}
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Sign Out Admin</span>
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button
              type="button"
              className="sidebar-toggle-btn"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{title}</h1>
              {subtitle && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{subtitle}</p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="admin-topbar-pill">
              <ShieldCheck size={16} />
              <span>{adminUser?.email}</span>
              <span className="admin-role-tag">ADMIN</span>
            </span>
          </div>
        </header>

        <main className="portal-content">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
