import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Eye, X, XCircle } from 'lucide-react';
import PortalLayout from '../components/PortalLayout';
import StatusBadge from '../components/StatusBadge';
import { useDemoUser } from '../context/DemoUserContext';
import { appointmentAPI } from '../services/api';

const AppointmentsPage = () => {
  const { demoPatient } = useDemoUser();
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [showAllDemo, setShowAllDemo] = useState(!demoPatient);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const loadAppointments = async (includeAll = showAllDemo) => {
    setLoading(true);
    setError('');
    try {
      const params = !includeAll && demoPatient?._id ? { patientId: demoPatient._id } : {};
      const res = await appointmentAPI.getAll(params);
      setAppointments(res.data.appointments || []);
    } catch {
      setError('Failed to fetch appointments. Please verify the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments(showAllDemo);
  }, [demoPatient, showAllDemo]);

  const handleCancel = async (appt) => {
    setActionMessage('');
    setError('');
    try {
      const res = await appointmentAPI.cancel(appt._id);
      setActionMessage(`Appointment ${res.data.appointment.appointmentId} cancelled.`);
      setAppointments((prev) =>
        prev.map((item) => (item._id === appt._id ? res.data.appointment : item))
      );
      if (selectedDetails?._id === appt._id) {
        setSelectedDetails(res.data.appointment);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel appointment.');
    }
  };

  const handleViewDetails = async (appt) => {
    setLoadingDetails(true);
    try {
      const res = await appointmentAPI.getById(appt._id);
      setSelectedDetails(res.data.appointment);
    } catch {
      setSelectedDetails(appt);
    } finally {
      setLoadingDetails(false);
    }
  };

  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'Pending' || a.status === 'Confirmed'
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === 'Completed' || a.status === 'Cancelled'
  );

  const visibleList =
    tab === 'upcoming'
      ? upcomingAppointments
      : tab === 'past'
      ? pastAppointments
      : appointments;

  return (
    <PortalLayout
      title="My Appointments"
      subtitle="Track upcoming visits, inspect appointment details, or cancel pending bookings"
    >
      <div
        className="card"
        style={{
          marginBottom: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'upcoming' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('upcoming')}
          >
            Upcoming ({upcomingAppointments.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'past' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('past')}
          >
            Past ({pastAppointments.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('all')}
          >
            All ({appointments.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {demoPatient && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowAllDemo((prev) => !prev)}
            >
              {showAllDemo ? 'Show Only My Bookings' : 'Include Sample Demo Bookings'}
            </button>
          )}
          <Link to="/book-appointment" className="btn btn-primary btn-sm">
            <CalendarPlus size={16} /> New Appointment
          </Link>
        </div>
      </div>

      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Loading appointments...</span>
        </div>
      ) : visibleList.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3 style={{ marginBottom: '0.4rem' }}>No Appointments in This View</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Book a consultation or switch tabs to see other appointment records.
          </p>
          <Link to="/book-appointment" className="btn btn-primary">
            Book Appointment
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Doctor Name</th>
                <th>Specialization</th>
                <th>Date</th>
                <th>Time</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleList.map((appt) => {
                const canCancel = appt.status === 'Pending' || appt.status === 'Confirmed';
                return (
                  <tr key={appt._id}>
                    <td>
                      <strong style={{ color: 'var(--primary-dark)', whiteSpace: 'nowrap' }}>
                        {appt.appointmentId}
                      </strong>
                    </td>
                    <td>{appt.doctorId?.name || 'Doctor'}</td>
                    <td>{appt.doctorId?.specialization || '-'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {new Date(appt.appointmentDate).toLocaleDateString()}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{appt.appointmentTime}</td>
                    <td style={{ maxWidth: '175px', overflowWrap: 'anywhere' }}>{appt.reason}</td>
                    <td>
                      <StatusBadge status={appt.status} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => handleViewDetails(appt)}
                        >
                          <Eye size={14} /> Details
                        </button>
                        {canCancel && (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => handleCancel(appt)}
                          >
                            <XCircle size={14} /> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {selectedDetails && (
        <div className="modal-overlay" onClick={() => setSelectedDetails(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h3>Appointment Details</h3>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                aria-label="Close modal"
                onClick={() => setSelectedDetails(null)}
              >
                <X size={16} />
              </button>
            </div>

            {loadingDetails ? (
              <div className="loading-box">
                <div className="spinner" />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontSize: '0.94rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{selectedDetails.appointmentId}</strong>
                  <StatusBadge status={selectedDetails.status} />
                </div>
                <div><strong>Patient Name:</strong> {selectedDetails.patientName}</div>
                <div><strong>Phone:</strong> {selectedDetails.phone}</div>
                <div><strong>Doctor:</strong> {selectedDetails.doctorId?.name}</div>
                <div><strong>Specialization:</strong> {selectedDetails.doctorId?.specialization}</div>
                <div>
                  <strong>Appointment Date:</strong>{' '}
                  {new Date(selectedDetails.appointmentDate).toLocaleDateString()}
                </div>
                <div><strong>Appointment Time:</strong> {selectedDetails.appointmentTime}</div>
                <div><strong>Reason:</strong> {selectedDetails.reason}</div>
                {selectedDetails.doctorId?.consultationFee !== undefined && (
                  <div>
                    <strong>Consultation Fee:</strong> ${selectedDetails.doctorId.consultationFee}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.35rem' }}>
              {(selectedDetails.status === 'Pending' || selectedDetails.status === 'Confirmed') && (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => handleCancel(selectedDetails)}
                >
                  Cancel Appointment
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSelectedDetails(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
};

export default AppointmentsPage;
