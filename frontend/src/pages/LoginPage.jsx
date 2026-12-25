import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogIn, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DemoNoticeBanner from '../components/DemoNoticeBanner';
import { authAPI } from '../services/api';
import { useDemoUser } from '../context/DemoUserContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginPage = () => {
  const navigate = useNavigate();
  const { setDemoPatient } = useDemoUser();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const validate = () => {
    const next = {};
    if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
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

  const fillDemoCredentials = () => {
    setForm({
      email: 'demo.patient@medicare.local',
      password: 'Password123!',
    });
    setErrors({});
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await authAPI.login({
        email: form.email.trim(),
        password: form.password,
      });
      setSuccessMessage(res.data.message || 'Login successful! Opening Patient Dashboard...');
      if (res.data.user) {
        setDemoPatient(res.data.user);
      }
      setTimeout(() => navigate('/dashboard'), 900);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <main className="auth-page">
        <div className="card auth-card auth-card-sm">
          <div style={{ marginBottom: '1.15rem' }}>
            <span className="section-pill">Patient Portal Login</span>
            <h1 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>Welcome Back</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Verify your credentials with bcryptjs and enter the MediCare Patient Portal.
            </p>
          </div>

          <DemoNoticeBanner text="Learning project notice: Login verifies your password with bcrypt.compare() and returns safe user info without JWT or session authentication. Subsequent requests are not token-authenticated." />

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
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                className="form-control"
                placeholder="demo.patient@medicare.local"
                value={form.email}
                onChange={handleChange}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                name="password"
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: '0.75rem' }}
              disabled={submitting}
            >
              <LogIn size={18} />
              {submitting ? 'Verifying Password...' : 'Login'}
            </button>

            <button
              type="button"
              className="btn btn-soft"
              style={{ width: '100%' }}
              onClick={fillDemoCredentials}
            >
              <Sparkles size={16} />
              Fill Fictional Demo Patient Credentials
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: '1.25rem',
              fontSize: '0.9rem',
              color: 'var(--text-muted)',
            }}
          >
            New patient?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Register here
            </Link>
          </p>

          <p
            style={{
              textAlign: 'center',
              marginTop: '0.85rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
            }}
          >
            Hospital administrator?{' '}
            <Link to="/admin/login" style={{ color: '#0f172a', fontWeight: 600 }}>
              Admin Login
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default LoginPage;
