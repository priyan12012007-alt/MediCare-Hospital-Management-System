import { useEffect, useState } from 'react';
import { Eye, FileText, ShieldAlert, X } from 'lucide-react';
import PortalLayout from '../components/PortalLayout';
import DemoNoticeBanner from '../components/DemoNoticeBanner';
import { medicalRecordAPI } from '../services/api';

const MedicalRecordsPage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    let active = true;
    const loadRecords = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await medicalRecordAPI.getAll();
        if (active) {
          setRecords(res.data.records || []);
        }
      } catch {
        if (active) {
          setError('Unable to fetch sample medical records. Ensure the backend server is running.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadRecords();
    return () => {
      active = false;
    };
  }, []);

  return (
    <PortalLayout
      title="Medical Records"
      subtitle="Fictional sample visit summaries, diagnoses, and prescriptions (Classroom Demo)"
    >
      <DemoNoticeBanner text="Privacy & Security Notice: This classroom demo displays fictional sample medical records only. Public endpoints never expose real patient records." />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Loading sample medical records...</span>
        </div>
      ) : records.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <ShieldAlert size={34} color="#0284c7" style={{ margin: '0 auto 0.75rem' }} />
          <h3>No Sample Medical Records Found</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Seed fictional sample data in the backend to view demonstration records.
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {records.map((rec) => (
            <article key={rec._id} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.75rem',
                }}
              >
                <span className="spec-badge" style={{ marginBottom: 0 }}>
                  {rec.recordId}
                </span>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Visit: {new Date(rec.visitDate).toLocaleDateString()}
                </span>
              </div>

              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.45rem' }}>{rec.diagnosis}</h3>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                  fontSize: '0.9rem',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <strong>Patient Name:</strong> {rec.patientId?.name || 'Jordan Taylor (Fictional)'}
                </div>
                <div>
                  <strong>Doctor Name:</strong> {rec.doctorId?.name || 'MediCare Doctor'} (
                  {rec.doctorId?.specialization || 'Specialist'})
                </div>
                <div>
                  <strong>Prescription:</strong> {rec.prescription}
                </div>
                <div>
                  <strong>Notes:</strong> {rec.notes || 'No additional notes.'}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setSelectedRecord(rec)}
              >
                <Eye size={15} /> View Full Record Details
              </button>
            </article>
          ))}
        </div>
      )}

      {selectedRecord && (
        <div className="modal-overlay" onClick={() => setSelectedRecord(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={20} color="#0284c7" />
                <h3>Medical Record Details</h3>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                aria-label="Close record details"
                onClick={() => setSelectedRecord(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.94rem' }}>
              <div><strong>Record ID:</strong> {selectedRecord.recordId}</div>
              <div>
                <strong>Patient Name:</strong>{' '}
                {selectedRecord.patientId?.name || 'Jordan Taylor (Fictional)'}
              </div>
              <div>
                <strong>Doctor Name:</strong> {selectedRecord.doctorId?.name} (
                {selectedRecord.doctorId?.specialization})
              </div>
              <div>
                <strong>Visit Date:</strong>{' '}
                {new Date(selectedRecord.visitDate).toLocaleDateString()}
              </div>
              <div><strong>Diagnosis:</strong> {selectedRecord.diagnosis}</div>
              <div
                style={{
                  background: 'var(--bg-soft-blue)',
                  padding: '0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                }}
              >
                <strong>Prescription:</strong>
                <p style={{ marginTop: '0.25rem' }}>{selectedRecord.prescription}</p>
              </div>
              <div>
                <strong>Clinical Notes:</strong>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {selectedRecord.notes || 'None'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSelectedRecord(null)}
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

export default MedicalRecordsPage;
