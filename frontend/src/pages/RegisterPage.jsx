import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DemoNoticeBanner from '../components/DemoNoticeBanner';
import { authAPI } from '../services/api';
import { useDemoUser } from '../context/DemoUserContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RegisterPage = () => {
  const navigate = useNavigate();
  const { setDemoPatient } = useDemoUser();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    address: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (!form.dateOfBirth) {
      next.dateOfBirth = 'Date of birth is required.';
    } else if (new Date(form.dateOfBirth) > new Date()) {
      next.dateOfBirth = 'Date of birth cannot be in the future.';
    }
    if (!form.gender) {
      next.gender = 'Please select a gender.';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      next.address = 'Address must be at least 5 characters.';
    }
    if (!form.password || form.password.length < 8) {
      next.password = 'Password must be at least 8 characters long.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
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
      const res = await authAPI.register(form);
      setSuccessMessage(res.data.message || 'Registration successful! Redirecting to dashboard...');
      if (res.data.user) {
        setDemoPatient(res.data.user);
      }
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Unable to register right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <main className="auth-page">
        <div className="card auth-card">
          <div style={{ marginBottom: '1.25rem' }}>
            <span className="section-pill">Patient Registration</span>
            <h1 style={{ fontSize: '1.7rem', marginBottom: '0.35rem' }}>
              Create Your MediCare Account
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Register as a patient to book appointments and manage your demo profile.
            </p>
          </div>

          <DemoNoticeBanner text="Passwords are hashed securely with bcryptjs before saving to MongoDB. Default role is PATIENT. No JWT or session tokens are issued." />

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
            <div className="form-grid">
              <div className="form-group full">
                <label className="form-label" htmlFor="reg-name">Full Name</label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Jordan Taylor"
                  value={form.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">Email Address</label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  className="form-control"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">Phone Number</label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  placeholder="555-0199"
                  value={form.phone}
                  onChange={handleChange}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-dob">Date of Birth</label>
                <input
                  id="reg-dob"
                  name="dateOfBirth"
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  className="form-control"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                />
                {errors.dateOfBirth && <span className="field-error">{errors.dateOfBirth}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-gender">Gender</label>
                <select
                  id="reg-gender"
                  name="gender"
                  className="form-control"
                  value={form.gender}
                  onChange={handleChange}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                {errors.gender && <span className="field-error">{errors.gender}</span>}
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="reg-address">Address</label>
                <input
                  id="reg-address"
                  name="address"
                  type="text"
                  className="form-control"
                  placeholder="Street address, City, State"
                  value={form.address}
                  onChange={handleChange}
                />
                {errors.address && <span className="field-error">{errors.address}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">Password (min 8 chars)</label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  className="form-control"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={handleChange}
                />
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                />
                {errors.confirmPassword && (
                  <span className="field-error">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={submitting}
            >
              <UserPlus size={18} />
              {submitting ? 'Creating Account...' : 'Register Patient Account'}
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
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Login here
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegisterPage;
