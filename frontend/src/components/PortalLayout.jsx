import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarPlus,
  FileText,
  HeartPulse,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PhoneCall,
  Stethoscope,
  UserCircle,
  X,
} from 'lucide-react';
import { useDemoUser } from '../context/DemoUserContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/book-appointment', label: 'Book Appointment', icon: CalendarPlus },
  { to: '/appointments', label: 'My Appointments', icon: CalendarCheck },
  { to: '/medical-records', label: 'Medical Records', icon: FileText },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
  { to: '/contact', label: 'Contact & Help', icon: PhoneCall },
];

const PortalLayout = ({ title, subtitle, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { demoPatient, clearDemoPatient } = useDemoUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearDemoPatient();
    navigate('/login');
  };

  return (
    <div className="portal-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`portal-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" className="brand-logo" onClick={() => setSidebarOpen(false)}>
            <div className="brand-badge">
              <HeartPulse size={20} />
            </div>
            <div>
              <span>MediCare</span>
              <span className="brand-subtext">Patient Portal</span>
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

        <nav className="sidebar-nav" aria-label="Patient Portal Sidebar">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div
          style={{
            borderTop: '1px solid var(--border-color)',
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
          {demoPatient ? (
            <button
              type="button"
              className="sidebar-link"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#b91c1c' }}
              onClick={handleLogout}
            >
              <LogOut size={18} />
              <span>Exit Demo Account</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="sidebar-link"
              onClick={() => setSidebarOpen(false)}
            >
              <LogIn size={18} />
              <span>Patient Login</span>
            </Link>
          )}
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
            {demoPatient ? (
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  background: 'var(--bg-soft-blue)',
                  border: '1px solid var(--border-color)',
                  padding: '0.4rem 0.85rem',
                  borderRadius: '999px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'var(--primary-dark)',
                }}
              >
                <UserCircle size={18} />
                <span>{demoPatient.name}</span>
              </Link>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </div>
            )}
          </div>
        </header>

        <main className="portal-content">{children}</main>
      </div>
    </div>
  );
};

export default PortalLayout;
