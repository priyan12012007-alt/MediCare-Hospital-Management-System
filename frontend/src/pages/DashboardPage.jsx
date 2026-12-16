import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  UserCircle,
  XCircle,
} from 'lucide-react';
import PortalLayout from '../components/PortalLayout';
import DemoNoticeBanner from '../components/DemoNoticeBanner';
import StatusBadge from '../components/StatusBadge';
import { useDemoUser } from '../context/DemoUserContext';
import { appointmentAPI, doctorAPI, medicalRecordAPI, patientAPI } from '../services/api';

const DashboardPage = () => {
  const { demoPatient } = useDemoUser();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(demoPatient);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const profileParams = demoPatient?._id ? { patientId: demoPatient._id } : {};
        const apptParams = demoPatient?._id ? { patientId: demoPatient._id } : {};
        const [profRes, apptRes, recRes, docRes] = await Promise.all([
          patientAPI.getProfile(profileParams),
          appointmentAPI.getAll(apptParams),
          medicalRecordAPI.getAll(),
          doctorAPI.getAll(),
        ]);
        if (!active) return;
        setProfile(profRes.data.patient || demoPatient);
        setAppointments(apptRes.data.appointments || []);
        setRecords((recRes.data.records || []).slice(0, 3));
        setDoctors((docRes.data.doctors || []).slice(0, 4));
      } catch (err) {
        if (active) {
          setError('Could not load dashboard data. Please ensure the backend and MongoDB are running.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [demoPatient]);

  const totalCount = appointments.length;
  const upcomingList = appointments.filter(
    (a) => a.status === 'Pending' || a.status === 'Confirmed'
  );
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const cancelledCount = appointments.filter((a) => a.status === 'Cancelled').length;
  const nextAppointment = upcomingList[0] || null;

  return (
    <PortalLayout
      title="Patient Dashboard"
      subtitle="Overview of your appointments, doctors, and fictional classroom demo records"
    >
      <DemoNoticeBanner />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Loading your patient dashboard...</span>
        </div>
      ) : (
        <>
          {/* Welcome & Profile Summary */}
          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, #0284c7, #0369a1)',
              color: '#ffffff',
              border: 'none',
              marginBottom: '1.5rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1.25rem',
              }}
            >
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    background: 'rgba(255,255,255,0.18)',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    marginBottom: '0.6rem',
                  }}
                >
                  {demoPatient ? 'Active Demo Patient' : 'Sample Fictional Demo Profile'} • Role:{' '}
                  {profile?.role || 'PATIENT'}
                </span>
                <h2 style={{ color: '#ffffff', fontSize: '1.65rem', marginBottom: '0.35rem' }}>
                  Welcome back, {profile?.name || 'Patient'}!
                </h2>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    fontSize: '0.88rem',
                    color: '#e0f2fe',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Mail size={15} /> {profile?.email || 'demo.patient@medicare.local'}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Phone size={15} /> {profile?.phone || '555-0148'}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={15} /> {profile?.address || 'Demo Address'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Link
                  to="/book-appointment"
                  className="btn"
                  style={{ background: '#ffffff', color: '#0369a1' }}
                >
                  <CalendarPlus size={17} />
                  Book Appointment
                </Link>
                <Link
                  to="/profile"
                  className="btn"
                  style={{
                    background: 'rgba(255,255,255,0.16)',
                    color: '#ffffff',
                    borderColor: 'rgba(255,255,255,0.38)',
                  }}
                >
                  <UserCircle size={17} />
                  Edit Profile
                </Link>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Total Appointments
                </span>
                <CalendarCheck size={20} color="#0284c7" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-dark)', marginTop: '0.5rem' }}>
                {totalCount}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Upcoming
                </span>
                <CalendarClock size={20} color="#d97706" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-dark)', marginTop: '0.5rem' }}>
                {upcomingList.length}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Completed
                </span>
                <CheckCircle2 size={20} color="#16a34a" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-dark)', marginTop: '0.5rem' }}>
                {completedCount}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Cancelled
                </span>
                <XCircle size={20} color="#dc2626" />
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-dark)', marginTop: '0.5rem' }}>
                {cancelledCount}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.9rem' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to="/book-appointment" className="btn btn-primary btn-sm">
                <CalendarPlus size={16} /> Book Appointment
              </Link>
              <Link to="/doctors" className="btn btn-soft btn-sm">
                <Stethoscope size={16} /> View Doctors
              </Link>
              <Link to="/appointments" className="btn btn-soft btn-sm">
                <CalendarCheck size={16} /> My Appointments
              </Link>
              <Link to="/medical-records" className="btn btn-soft btn-sm">
                <FileText size={16} /> Medical Records
              </Link>
              <Link to="/profile" className="btn btn-soft btn-sm">
                <UserCircle size={16} /> My Profile
              </Link>
            </div>
          </div>

          {/* Upcoming Appointment + Recent Medical Records */}
          <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <h3 style={{ fontSize: '1.08rem' }}>Upcoming Appointment</h3>
                <Link to="/appointments" style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
                  View all
                </Link>
              </div>

              {nextAppointment ? (
                <div
                  style={{
                    background: 'var(--bg-soft-blue)',
                    borderRadius: '14px',
                    padding: '1.1rem',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <strong style={{ color: 'var(--primary-dark)' }}>
                      {nextAppointment.appointmentId}
                    </strong>
                    <StatusBadge status={nextAppointment.status} />
                  </div>
                  <h4 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>
                    {nextAppointment.doctorId?.name || 'Assigned Specialist'}
                  </h4>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    {nextAppointment.doctorId?.specialization || 'Medical Consultation'}
                  </p>
                  <div style={{ fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span>
                      <strong>Date:</strong>{' '}
                      {new Date(nextAppointment.appointmentDate).toLocaleDateString()}
                    </span>
                    <span>
                      <strong>Time:</strong> {nextAppointment.appointmentTime}
                    </span>
                    <span>
                      <strong>Reason:</strong> {nextAppointment.reason}
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '1rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No upcoming appointments yet.{' '}
                  <Link to="/book-appointment" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                    Book one now
                  </Link>
                  .
                </div>
              )}
            </div>

            <div className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <h3 style={{ fontSize: '1.08rem' }}>Recent Medical Records (Fictional Demo)</h3>
                <Link to="/medical-records" style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
                  View all
                </Link>
              </div>

              {records.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No sample medical records found.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {records.map((rec) => (
                    <div
                      key={rec._id}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border-color)',
                        background: '#ffffff',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <span>{rec.recordId}</span>
                        <span>{new Date(rec.visitDate).toLocaleDateString()}</span>
                      </div>
                      <strong style={{ display: 'block', fontSize: '0.94rem', marginTop: '0.2rem' }}>
                        {rec.diagnosis}
                      </strong>
                      <span style={{ fontSize: '0.83rem', color: 'var(--primary-dark)' }}>
                        {rec.doctorId?.name || 'MediCare Physician'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Available Doctors */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h3 style={{ fontSize: '1.08rem' }}>Available Doctors</h3>
              <Link to="/doctors" style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
                Explore full directory
              </Link>
            </div>
            <div className="grid-4">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: '14px',
                    padding: '1rem',
                    background: '#f8fbff',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <img
                    src={doc.image}
                    alt={doc.name}
                    style={{ width: '64px', height: '64px', borderRadius: '14px' }}
                  />
                  <strong style={{ fontSize: '0.96rem' }}>{doc.name}</strong>
                  <span className="spec-badge" style={{ marginBottom: 0 }}>
                    {doc.specialization}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Fee: ${doc.consultationFee}
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '0.35rem' }}
                    onClick={() => navigate(`/book-appointment?doctorId=${doc._id}`)}
                  >
                    Book Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </PortalLayout>
  );
};

export default DashboardPage;
