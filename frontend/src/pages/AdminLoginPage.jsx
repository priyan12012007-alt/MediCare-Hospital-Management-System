import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck, UserCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { adminAPI } from '../services/api';
import { useAdminAuth } from '../context/AdminAuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { isAdminAuthenticated, adminUser, loginAdmin } = useAdminAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (isAdminAuthenticated && adminUser?.role === 'ADMIN') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAdminAuthenticated, adminUser, navigate]);

  const validate = () => {
    const next = {};
    if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid admin email address.';
    }
    if (!form.password) {
      next.password = 'Admin password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await adminAPI.login({
        email: form.email.trim(),
        password: form.password,
      });

      const { token, admin, message } = res.data || {};
      if (!token || !admin || admin.role !== 'ADMIN') {
        setServerError('Authorization failed: administrator role is required.');
        return;
      }

      loginAdmin(token, admin);
      setSuccessMessage(message || 'Admin login successful! Redirecting to Admin Dashboard...');
      setTimeout(() => navigate('/admin/dashboard', { replace: true }), 600);
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          'Admin login failed. Please verify your authorized administrator credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <main className="auth-page admin-auth-bg">
        <div className="card auth-card auth-card-sm admin-auth-card">
          <div style={{ marginBottom: '1.15rem' }}>
            <span className="section-pill admin-pill">
              <ShieldCheck size={14} />
              Authorized Admin Portal
            </span>
            <h1 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>Admin Sign In</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Sign in with your MediCare HMS administrator credentials to manage hospital operations.
            </p>
          </div>

          <div className="admin-security-notice" role="note">
            <Lock size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              <strong>Restricted Access:</strong> Credentials are verified against the separate{' '}
              <code>Admin</code> MongoDB collection using bcrypt and protected with JWT
              authentication. Patient accounts cannot log in here, and public admin registration is
              disabled.
            </span>
          </div>

          {serverError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{serverError}</span>
            </div>
          )}

          {successMessage && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-login-email">
                Admin Email Address
              </label>
              <input
                id="admin-login-email"
                name="email"
                type="email"
                autoComplete="username"
                className="form-control"
                placeholder="admin@medicare.local"
                value={form.email}
                onChange={handleChange}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-login-password">
                Admin Password
              </label>
              <input
                id="admin-login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                className="form-control"
                placeholder="Enter administrator password"
                value={form.password}
                onChange={handleChange}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn admin-btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              <ShieldCheck size={18} />
              {submitting ? 'Authenticating...' : 'Sign In to Admin Portal'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.35rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-muted)',
            }}
          >
            <p style={{ marginBottom: '0.45rem' }}>
              Are you a patient trying to book an appointment or view records?
            </p>
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--primary)',
                fontWeight: 600,
              }}
            >
              <UserCircle size={16} />
              Go to Patient Login
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminLoginPage;
