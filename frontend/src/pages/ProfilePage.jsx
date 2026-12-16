import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, Save, UserCircle } from 'lucide-react';
import PortalLayout from '../components/PortalLayout';
import DemoNoticeBanner from '../components/DemoNoticeBanner';
import { useDemoUser } from '../context/DemoUserContext';
import { patientAPI } from '../services/api';

const ProfilePage = () => {
  const { demoPatient, setDemoPatient } = useDemoUser();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    dateOfBirth: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const params = demoPatient?._id ? { patientId: demoPatient._id } : {};
        const res = await patientAPI.getProfile(params);
        if (!active) return;
        const p = res.data.patient;
        setProfile(p);
        setForm({
          name: p.name || '',
          phone: p.phone || '',
          address: p.address || '',
          dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '',
        });
      } catch {
        if (active) setError('Could not load patient profile.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [demoPatient?._id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      setError('Address must be at least 5 characters.');
      return;
    }
    if (!form.dateOfBirth || new Date(form.dateOfBirth) > new Date()) {
      setError('Please provide a valid date of birth in the past.');
      return;
    }

    setSaving(true);
    try {
      const res = await patientAPI.updateProfile({
        patientId: profile?._id,
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        dateOfBirth: form.dateOfBirth,
      });
      const updated = res.data.patient;
      setProfile(updated);
      if (demoPatient?._id === updated._id) {
        setDemoPatient(updated);
      }
      setSuccess(res.data.message || 'Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const initials = (profile?.name || 'PT')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <PortalLayout
      title="My Profile"
      subtitle="View your patient information and update contact details"
    >
      <DemoNoticeBanner text="Classroom demo profile page: Patients can edit name, phone, address, and date of birth. Role is locked to PATIENT and cannot be modified." />

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Loading patient profile...</span>
        </div>
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Profile Summary Card */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '74px',
                  height: '74px',
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.5rem',
                  fontWeight: 800,
                }}
              >
                {initials || <UserCircle size={34} />}
              </div>
              <div>
                <h2 style={{ fontSize: '1.3rem' }}>{profile?.name}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{profile?.email}</p>
                <span className="spec-badge" style={{ marginTop: '0.35rem', marginBottom: 0 }}>
                  Role: {profile?.role || 'PATIENT'}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                fontSize: '0.92rem',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '1rem',
              }}
            >
              <div><strong>Full Name:</strong> {profile?.name}</div>
              <div><strong>Email:</strong> {profile?.email}</div>
              <div><strong>Phone Number:</strong> {profile?.phone}</div>
              <div>
                <strong>Date of Birth:</strong>{' '}
                {profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : '-'}
              </div>
              <div><strong>Gender:</strong> {profile?.gender}</div>
              <div><strong>Address:</strong> {profile?.address}</div>
            </div>
          </div>

          {/* Edit Form */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>Edit Patient Details</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.15rem' }}>
              Update your personal contact details below. Email and role are read-only.
            </p>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  name="name"
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-phone">Phone Number</label>
                  <input
                    id="prof-phone"
                    name="phone"
                    type="tel"
                    className="form-control"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-dob">Date of Birth</label>
                  <input
                    id="prof-dob"
                    name="dateOfBirth"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    className="form-control"
                    value={form.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-address">Address</label>
                <input
                  id="prof-address"
                  name="address"
                  type="text"
                  className="form-control"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-role">Account Role (Locked)</label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={15}
                    color="#64748b"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    id="prof-role"
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '2.2rem' }}
                    value={profile?.role || 'PATIENT'}
                    disabled
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={saving}
              >
                <Save size={17} />
                {saving ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </PortalLayout>
  );
};

export default ProfilePage;
