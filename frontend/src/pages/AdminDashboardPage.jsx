import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import StatusBadge from '../components/StatusBadge';
import { adminAPI } from '../services/api';
import { useAdminAuth } from '../context/AdminAuthContext';

const APPOINTMENT_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const SPECIALIZATIONS = [
  'Cardiologist',
  'Dermatologist',
  'Neurologist',
  'Pediatrician',
  'Orthopedic',
  'General Physician',
  'Gynecologist',
];

const EMPTY_DOCTOR_FORM = {
  name: '',
  specialization: 'Cardiologist',
  qualification: '',
  experience: '',
  consultationFee: '',
  availability: 'Mon - Fri | 09:00 AM - 03:00 PM',
  image: '/images/doctors/doctor-1.svg',
  bio: '',
};

const TAB_META = {
  overview: {
    title: 'Admin Dashboard',
    subtitle: 'Hospital-wide overview protected by ADMIN JWT authorization',
  },
  appointments: {
    title: 'Manage Appointments',
    subtitle: 'Review and update status for appointments across all patients',
  },
  patients: {
    title: 'Registered Patients',
    subtitle: 'Directory of patient accounts stored in the User collection',
  },
  doctors: {
    title: 'Manage Doctors',
    subtitle: 'Add, update, or remove MediCare HMS physicians',
  },
  records: {
    title: 'Medical Records',
    subtitle: 'Hospital medical record overview for authorized administrators',
  },
};

const AdminDashboardPage = () => {
  const { adminUser, logoutAdmin } = useAdminAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    totalMedicalRecords: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [records, setRecords] = useState([]);

  const [apptStatusFilter, setApptStatusFilter] = useState('All');
  const [apptSearch, setApptSearch] = useState('');
  const [patientSearch, setPatientSearch] = useState('');

  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState(null);
  const [doctorForm, setDoctorForm] = useState(EMPTY_DOCTOR_FORM);
  const [doctorSubmitting, setDoctorSubmitting] = useState(false);

  const showToastMessage = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleAuthError = useCallback(
    (err) => {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        logoutAdmin();
        navigate('/admin/login', { replace: true });
        return true;
      }
      return false;
    },
    [logoutAdmin, navigate]
  );

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, apptRes, patRes, docRes, recRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAppointments(),
        adminAPI.getPatients(),
        adminAPI.getDoctors(),
        adminAPI.getMedicalRecords(),
      ]);
      setStats(statsRes.data.stats || {});
      setRecentAppointments(statsRes.data.recentAppointments || []);
      setAppointments(apptRes.data.appointments || []);
      setPatients(patRes.data.patients || []);
      setDoctors(docRes.data.doctors || []);
      setRecords(recRes.data.records || []);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message ||
            'Unable to load admin dashboard data. Ensure backend and MongoDB are running.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleStatusChange = async (appointmentId, newStatus) => {
    setError('');
    try {
      const res = await adminAPI.updateAppointmentStatus(appointmentId, newStatus);
      const updated = res.data.appointment;
      setAppointments((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
      setRecentAppointments((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data.stats || {});
      showToastMessage(`Appointment ${updated.appointmentId} marked as ${newStatus}.`);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.response?.data?.message || 'Could not update appointment status.');
      }
    }
  };

  const openAddDoctor = () => {
    setEditingDoctorId(null);
    setDoctorForm(EMPTY_DOCTOR_FORM);
    setShowDoctorForm(true);
  };

  const openEditDoctor = (doc) => {
    setEditingDoctorId(doc._id);
    setDoctorForm({
      name: doc.name || '',
      specialization: doc.specialization || 'Cardiologist',
      qualification: doc.qualification || '',
      experience: String(doc.experience ?? ''),
      consultationFee: String(doc.consultationFee ?? ''),
      availability: doc.availability || '',
      image: doc.image || '/images/doctors/doctor-1.svg',
      bio: doc.bio || '',
    });
    setShowDoctorForm(true);
  };

  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setDoctorSubmitting(true);
    try {
      const payload = {
        ...doctorForm,
        experience: Number(doctorForm.experience),
        consultationFee: Number(doctorForm.consultationFee),
      };

      if (editingDoctorId) {
        const res = await adminAPI.updateDoctor(editingDoctorId, payload);
        setDoctors((prev) =>
          prev.map((d) => (d._id === editingDoctorId ? res.data.doctor : d))
        );
        showToastMessage('Doctor updated successfully.');
      } else {
        const res = await adminAPI.createDoctor(payload);
        setDoctors((prev) => [...prev, res.data.doctor]);
        showToastMessage('New doctor added successfully.');
      }
      setShowDoctorForm(false);
      setEditingDoctorId(null);
      setDoctorForm(EMPTY_DOCTOR_FORM);
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data.stats || {});
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.response?.data?.message || 'Failed to save doctor record.');
      }
    } finally {
      setDoctorSubmitting(false);
    }
  };

  const handleDeleteDoctor = async (doc) => {
    if (!window.confirm(`Remove ${doc.name} from the MediCare doctor directory?`)) {
      return;
    }
    setError('');
    try {
      await adminAPI.deleteDoctor(doc._id);
      setDoctors((prev) => prev.filter((d) => d._id !== doc._id));
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data.stats || {});
      showToastMessage(`${doc.name} removed from directory.`);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.response?.data?.message || 'Could not remove doctor.');
      }
    }
  };

  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus = apptStatusFilter === 'All' || appt.status === apptStatusFilter;
    const term = apptSearch.trim().toLowerCase();
    const matchesSearch =
      !term ||
      appt.appointmentId?.toLowerCase().includes(term) ||
      appt.patientName?.toLowerCase().includes(term) ||
      appt.doctorId?.name?.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const filteredPatients = patients.filter((p) => {
    const term = patientSearch.trim().toLowerCase();
    if (!term) return true;
    return (
      p.name?.toLowerCase().includes(term) ||
      p.email?.toLowerCase().includes(term) ||
      p.phone?.toLowerCase().includes(term)
    );
  });

  const meta = TAB_META[activeTab] || TAB_META.overview;

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title={meta.title}
      subtitle={meta.subtitle}
    >
      {toast && (
        <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Loading MediCare Admin Dashboard...</span>
        </div>
      ) : (
        <>
          {/* Admin Banner */}
          <div className="card admin-hero-banner">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div>
                <span className="admin-banner-pill">
                  <ShieldCheck size={14} />
                  JWT Authenticated • Role: {adminUser?.role || 'ADMIN'}
                </span>
                <h2 style={{ color: '#ffffff', fontSize: '1.55rem', marginBottom: '0.25rem' }}>
                  Welcome, {adminUser?.name || 'System Administrator'}
                </h2>
                <p style={{ color: '#cbd5e1', fontSize: '0.88rem' }}>
                  {adminUser?.department || 'Hospital Administration'} • Separate Admin Collection
                  Access
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  color: '#ffffff',
                  borderColor: 'rgba(255,255,255,0.28)',
                }}
                onClick={loadAllData}
              >
                <RefreshCw size={15} />
                Refresh Data
              </button>
            </div>
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <>
              <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="stat-label">Registered Patients</span>
                    <Users size={20} color="#0f172a" />
                  </div>
                  <div className="stat-value">{stats.totalPatients}</div>
                </div>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="stat-label">Active Doctors</span>
                    <Stethoscope size={20} color="#0284c7" />
                  </div>
                  <div className="stat-value">{stats.totalDoctors}</div>
                </div>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="stat-label">Total Appointments</span>
                    <CalendarCheck size={20} color="#0d9488" />
                  </div>
                  <div className="stat-value">{stats.totalAppointments}</div>
                </div>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="stat-label">Medical Records</span>
                    <FileText size={20} color="#4f46e5" />
                  </div>
                  <div className="stat-value">{stats.totalMedicalRecords}</div>
                </div>
              </div>

              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.02rem', marginBottom: '0.85rem' }}>
                  Appointment Status Breakdown
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <span className="status-summary-chip status-pending">
                    Pending: {stats.pendingAppointments}
                  </span>
                  <span className="status-summary-chip status-confirmed">
                    Confirmed: {stats.confirmedAppointments}
                  </span>
                  <span className="status-summary-chip status-completed">
                    Completed: {stats.completedAppointments}
                  </span>
                  <span className="status-summary-chip status-cancelled">
                    Cancelled: {stats.cancelledAppointments}
                  </span>
                </div>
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
                  <h3 style={{ fontSize: '1.05rem' }}>Recent Appointments</h3>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => setActiveTab('appointments')}
                  >
                    Manage All
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Date & Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAppointments.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            No appointments found.
                          </td>
                        </tr>
                      ) : (
                        recentAppointments.map((appt) => (
                          <tr key={appt._id}>
                            <td>
                              <strong>{appt.appointmentId}</strong>
                            </td>
                            <td>{appt.patientName}</td>
                            <td>{appt.doctorId?.name || 'N/A'}</td>
                            <td>
                              {new Date(appt.appointmentDate).toLocaleDateString()} •{' '}
                              {appt.appointmentTime}
                            </td>
                            <td>
                              <StatusBadge status={appt.status} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Appointments Tab */}
          {activeTab === 'appointments' && (
            <div className="card">
              <div className="admin-toolbar">
                <div className="admin-search-box">
                  <Search size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search by ID, patient, or doctor..."
                    value={apptSearch}
                    onChange={(e) => setApptSearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-control"
                  style={{ width: 'auto', minWidth: '160px' }}
                  value={apptStatusFilter}
                  onChange={(e) => setApptStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  {APPOINTMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Appointment ID</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date & Time</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No matching appointments found.
                        </td>
                      </tr>
                    ) : (
                      filteredAppointments.map((appt) => (
                        <tr key={appt._id}>
                          <td>
                            <strong>{appt.appointmentId}</strong>
                          </td>
                          <td>
                            <div>{appt.patientName}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {appt.phone}
                            </div>
                          </td>
                          <td>
                            <div>{appt.doctorId?.name || 'Removed Doctor'}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {appt.doctorId?.specialization || ''}
                            </div>
                          </td>
                          <td>
                            <div>{new Date(appt.appointmentDate).toLocaleDateString()}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {appt.appointmentTime}
                            </div>
                          </td>
                          <td style={{ maxWidth: '220px' }}>{appt.reason}</td>
                          <td>
                            <StatusBadge status={appt.status} />
                          </td>
                          <td>
                            <select
                              aria-label={`Change status for ${appt.appointmentId}`}
                              className="form-control"
                              style={{ padding: '0.35rem 0.55rem', fontSize: '0.82rem' }}
                              value={appt.status}
                              onChange={(e) => handleStatusChange(appt._id, e.target.value)}
                            >
                              {APPOINTMENT_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Patients Tab */}
          {activeTab === 'patients' && (
            <div className="card">
              <div className="admin-toolbar">
                <div className="admin-search-box">
                  <Search size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search patients by name, email, or phone..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                  />
                </div>
                <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {filteredPatients.length} patient(s)
                </span>
              </div>

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Gender</th>
                      <th>Role</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No patients found.
                        </td>
                      </tr>
                    ) : (
                      filteredPatients.map((p) => (
                        <tr key={p._id}>
                          <td>
                            <strong>{p.name}</strong>
                          </td>
                          <td>{p.email}</td>
                          <td>{p.phone}</td>
                          <td>{p.gender}</td>
                          <td>
                            <span className="patient-role-tag">{p.role}</span>
                          </td>
                          <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Doctors Tab */}
          {activeTab === 'doctors' && (
            <div className="card">
              <div className="admin-toolbar">
                <h3 style={{ fontSize: '1.05rem' }}>Doctor Directory ({doctors.length})</h3>
                <button type="button" className="btn admin-btn-primary btn-sm" onClick={openAddDoctor}>
                  <Plus size={16} />
                  Add Doctor
                </button>
              </div>

              {showDoctorForm && (
                <form onSubmit={handleDoctorSubmit} className="admin-inline-form">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '1rem',
                    }}
                  >
                    <h4>{editingDoctorId ? 'Edit Doctor' : 'Add New Doctor'}</h4>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setShowDoctorForm(false)}
                    >
                      <X size={15} />
                      Cancel
                    </button>
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input
                        className="form-control"
                        required
                        placeholder="Dr. Alex Morgan"
                        value={doctorForm.name}
                        onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Specialization</label>
                      <select
                        className="form-control"
                        value={doctorForm.specialization}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, specialization: e.target.value })
                        }
                      >
                        {SPECIALIZATIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Qualification</label>
                      <input
                        className="form-control"
                        required
                        placeholder="MD, Cardiology"
                        value={doctorForm.qualification}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, qualification: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Experience (Years)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        required
                        value={doctorForm.experience}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, experience: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Consultation Fee ($)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        required
                        value={doctorForm.consultationFee}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, consultationFee: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Availability</label>
                      <input
                        className="form-control"
                        required
                        value={doctorForm.availability}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, availability: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Short Bio</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={doctorForm.bio}
                      onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn admin-btn-primary btn-sm" disabled={doctorSubmitting}>
                    {doctorSubmitting ? 'Saving...' : editingDoctorId ? 'Update Doctor' : 'Save Doctor'}
                  </button>
                </form>
              )}

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Specialization</th>
                      <th>Experience</th>
                      <th>Fee</th>
                      <th>Availability</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No doctors registered.
                        </td>
                      </tr>
                    ) : (
                      doctors.map((doc) => (
                        <tr key={doc._id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                              <img
                                src={doc.image}
                                alt={doc.name}
                                style={{ width: '38px', height: '38px', borderRadius: '10px' }}
                              />
                              <div>
                                <strong>{doc.name}</strong>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                  {doc.qualification}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="spec-badge" style={{ marginBottom: 0 }}>
                              {doc.specialization}
                            </span>
                          </td>
                          <td>{doc.experience} yrs</td>
                          <td>${doc.consultationFee}</td>
                          <td style={{ fontSize: '0.84rem' }}>{doc.availability}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => openEditDoctor(doc)}
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => handleDeleteDoctor(doc)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Medical Records Tab */}
          {activeTab === 'records' && (
            <div className="card">
              <div className="admin-toolbar">
                <h3 style={{ fontSize: '1.05rem' }}>Medical Records ({records.length})</h3>
              </div>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Record ID</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Visit Date</th>
                      <th>Diagnosis</th>
                      <th>Prescription</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No medical records found.
                        </td>
                      </tr>
                    ) : (
                      records.map((rec) => (
                        <tr key={rec._id}>
                          <td>
                            <strong>{rec.recordId}</strong>
                          </td>
                          <td>{rec.patientId?.name || 'N/A'}</td>
                          <td>{rec.doctorId?.name || 'N/A'}</td>
                          <td>{new Date(rec.visitDate).toLocaleDateString()}</td>
                          <td style={{ maxWidth: '240px' }}>{rec.diagnosis}</td>
                          <td style={{ maxWidth: '240px' }}>{rec.prescription}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboardPage;
