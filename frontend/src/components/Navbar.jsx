import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HeartPulse, LayoutDashboard, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { useDemoUser } from '../context/DemoUserContext';
import { useAdminAuth } from '../context/AdminAuthContext';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { demoPatient, clearDemoPatient } = useDemoUser();
  const { isAdminAuthenticated, logoutAdmin } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    clearDemoPatient();
    setMobileOpen(false);
    navigate('/login');
  };

  const handleAdminLogout = () => {
    logoutAdmin();
    setMobileOpen(false);
    navigate('/admin/login');
  };

  return (
    <header className="public-navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <div className="brand-badge">
            <HeartPulse size={22} />
          </div>
          <div>
            <span>MediCare</span>
            <span className="brand-subtext">Hospital Management System</span>
          </div>
        </Link>

        <ul className="nav-links">
          <li>
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Home
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => handleSectionLink('about-us')}
            >
              About Us
            </button>
          </li>
          <li>
            <Link
              to="/doctors"
              className={`nav-link ${location.pathname === '/doctors' ? 'active' : ''}`}
            >
              Doctors
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => handleSectionLink('medical-services')}
            >
              Services
            </button>
          </li>
          <li>
            <Link
              to="/contact"
              className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}
            >
              Contact
            </Link>
          </li>
        </ul>

        <div className="nav-actions desktop-only">
          {demoPatient ? (
            <>
              <Link to="/dashboard" className="btn btn-soft btn-sm">
                <LayoutDashboard size={16} />
                Patient Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Exit Demo
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Patient Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}

          {isAdminAuthenticated ? (
            <>
              <Link to="/admin/dashboard" className="btn admin-btn-soft btn-sm">
                <ShieldCheck size={15} />
                Admin Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleAdminLogout}
              >
                <LogOut size={15} />
                Admin Logout
              </button>
            </>
          ) : (
            <Link to="/admin/login" className="btn admin-btn-outline btn-sm">
              <ShieldCheck size={15} />
              Admin Login
            </Link>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          style={{
            background: '#ffffff',
            borderTop: '1px solid var(--border-color)',
            padding: '1rem 1.25rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <Link to="/" className="nav-link" onClick={() => setMobileOpen(false)}>
            Home
          </Link>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
            onClick={() => handleSectionLink('about-us')}
          >
            About Us
          </button>
          <Link to="/doctors" className="nav-link" onClick={() => setMobileOpen(false)}>
            Doctors
          </Link>
          <button
            type="button"
            className="nav-link"
            style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
            onClick={() => handleSectionLink('medical-services')}
          >
            Services
          </button>
          <Link to="/contact" className="nav-link" onClick={() => setMobileOpen(false)}>
            Contact
          </Link>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', paddingTop: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              {demoPatient ? (
                <>
                  <Link
                    to="/dashboard"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Patient Dashboard
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                    onClick={handleLogout}
                  >
                    Exit Demo
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Patient Login
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              {isAdminAuthenticated ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    className="btn admin-btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    <ShieldCheck size={15} />
                    Admin Dashboard
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                    onClick={handleAdminLogout}
                  >
                    Admin Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/admin/login"
                  className="btn admin-btn-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => setMobileOpen(false)}
                >
                  <ShieldCheck size={15} />
                  Admin Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
