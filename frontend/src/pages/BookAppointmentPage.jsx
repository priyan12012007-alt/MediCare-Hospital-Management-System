import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CalendarPlus, CheckCircle2 } from 'lucide-react';
import PortalLayout from '../components/PortalLayout';
import StatusBadge from '../components/StatusBadge';
import { useDemoUser } from '../context/DemoUserContext';
import { appointmentAPI, doctorAPI } from '../services/api';

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:30 AM',
  '01:30 PM',
  '02:30 PM',
  '03:30 PM',
  '04:30 PM',
];

const getTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const BookAppointmentPage = () => {
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get('doctorId') || '';
  const { demoPatient } = useDemoUser();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [form, setForm] = useState({
    patientName: demoPatient?.name || '',
    phone: demoPatient?.phone || '',
    doctorId: preselectedDoctorId,
    specialization: '',
    appointmentDate: getTodayDateString(),
    appointmentTime: '10:00 AM',
    reason: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      try {
        const res = await doctorAPI.getAll();
        if (!active) return;
        const list = res.data.doctors || [];
        setDoctors(list);

        if (list.length > 0) {
          const matched = list.find((d) => d._id === preselectedDoctorId) || list[0];
          setForm((prev) => ({
            ...prev,
            doctorId: matched._id,
            specialization: matched.specialization,
          }));
        }
      } catch {
        if (active) setServerError('Could not load doctors for booking.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };
    loadDoctors();
    return () => {
      active = false;
    };
  }, [preselectedDoctorId]);

  const handleDoctorChange = (e) => {
    const selectedId = e.target.value;
    const doc = doctors.find((d) => d._id === selectedId);
    setForm((prev) => ({
      ...prev,
      doctorId: selectedId,
      specialization: doc ? doc.specialization : '',
    }));
    if (errors.doctorId) setErrors((prev) => ({ ...prev, doctorId: '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.patientName.trim()) next.patientName = 'Patient name is required.';
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Valid phone number is required.';
    }
    if (!form.doctorId) next.doctorId = 'Please select a doctor.';
    if (!form.appointmentDate) {
      next.appointmentDate = 'Appointment date is required.';
    } else if (form.appointmentDate < getTodayDateString()) {
      next.appointmentDate = 'Appointment date cannot be in the past.';
    }
    if (!form.appointmentTime) next.appointmentTime = 'Please select a time slot.';
    if (!form.reason.trim()) next.reason = 'Please describe the reason for your visit.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setConfirmedAppointment(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await appointmentAPI.create({
        patientId: demoPatient?._id || null,
        patientName: form.patientName.trim(),
        phone: form.phone.trim(),
        doctorId: form.doctorId,
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        reason: form.reason.trim(),
      });
      setConfirmedAppointment(res.data.appointment);
      setForm((prev) => ({ ...prev, reason: '' }));
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to schedule appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout
      title="Book Appointment"
      subtitle="Schedule a consultation with any MediCare specialist"
    >
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>Appointment Details</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            Complete all required fields below. Past dates are automatically blocked.
          </p>

          {serverError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{serverError}</span>
            </div>
          )}

          {loadingDoctors ? (
            <div className="loading-box">
              <div className="spinner" />
              <span>Loading doctor schedule...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="appt-patient">Patient Name</label>
                <input
                  id="appt-patient"
                  name="patientName"
                  type="text"
                  className="form-control"
                  placeholder="Enter patient full name"
                  value={form.patientName}
                  onChange={handleChange}
                />
                {errors.patientName && <span className="field-error">{errors.patientName}</span>}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="appt-doctor">Select Doctor</label>
                  <select
                    id="appt-doctor"
                    name="doctorId"
                    className="form-control"
                    value={form.doctorId}
                    onChange={handleDoctorChange}
                  >
                    {doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        {doc.name} (${doc.consultationFee})
                      </option>
                    ))}
                  </select>
                  {errors.doctorId && <span className="field-error">{errors.doctorId}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="appt-spec">Specialization</label>
                  <input
                    id="appt-spec"
                    type="text"
                    className="form-control"
                    value={form.specialization}
                    disabled
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="appt-date">Appointment Date</label>
                  <input
                    id="appt-date"
                    name="appointmentDate"
                    type="date"
                    min={getTodayDateString()}
                    className="form-control"
                    value={form.appointmentDate}
                    onChange={handleChange}
                  />
                  {errors.appointmentDate && (
                    <span className="field-error">{errors.appointmentDate}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="appt-time">Appointment Time</label>
                  <select
                    id="appt-time"
                    name="appointmentTime"
                    className="form-control"
                    value={form.appointmentTime}
                    onChange={handleChange}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {errors.appointmentTime && (
                    <span className="field-error">{errors.appointmentTime}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="appt-phone">Phone Number</label>
                <input
                  id="appt-phone"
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
                <label className="form-label" htmlFor="appt-reason">Reason for Visit</label>
                <textarea
                  id="appt-reason"
                  name="reason"
                  rows={3}
                  className="form-control"
                  placeholder="Briefly describe symptoms or consultation reason..."
                  value={form.reason}
                  onChange={handleChange}
                />
                {errors.reason && <span className="field-error">{errors.reason}</span>}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                <CalendarPlus size={18} />
                {submitting ? 'Confirming Booking...' : 'Confirm Appointment'}
              </button>
            </form>
          )}
        </div>

        {/* Confirmation or Preparation Card */}
        <div>
          {confirmedAppointment ? (
            <div className="card" style={{ borderColor: '#86efac', background: '#f0fdf4' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
                <CheckCircle2 size={26} color="#16a34a" />
                <h3 style={{ color: '#166534' }}>Appointment Confirmed!</h3>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#15803d', marginBottom: '1rem' }}>
                Your appointment has been saved to MongoDB with a unique Appointment ID.
              </p>

              <div
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '1rem',
                  border: '1px solid #bbf7d0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  fontSize: '0.9rem',
                  marginBottom: '1.15rem',
                }}
              >
                <div>
                  <strong>Appointment ID:</strong> {confirmedAppointment.appointmentId}
                </div>
                <div>
                  <strong>Patient:</strong> {confirmedAppointment.patientName}
                </div>
                <div>
                  <strong>Doctor:</strong> {confirmedAppointment.doctorId?.name} (
                  {confirmedAppointment.doctorId?.specialization})
                </div>
                <div>
                  <strong>Date & Time:</strong>{' '}
                  {new Date(confirmedAppointment.appointmentDate).toLocaleDateString()} at{' '}
                  {confirmedAppointment.appointmentTime}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <strong>Status:</strong> <StatusBadge status={confirmedAppointment.status} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/appointments" className="btn btn-primary btn-sm">
                  View My Appointments
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setConfirmedAppointment(null)}
                >
                  Book Another
                </button>
              </div>
            </div>
          ) : (
            <div className="card" style={{ background: 'var(--bg-soft-blue)' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.65rem' }}>Booking Guidelines</h3>
              <ul
                style={{
                  paddingLeft: '1.15rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.55rem',
                  fontSize: '0.9rem',
                  color: 'var(--text-body)',
                }}
              >
                <li>New bookings start with status <strong>Pending</strong> until reviewed.</li>
                <li>You cannot select dates earlier than today.</li>
                <li>Each booking receives a unique ID such as <code>APT-123456</code>.</li>
                <li>You can inspect or cancel appointments anytime from My Appointments.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
};

export default BookAppointmentPage;
