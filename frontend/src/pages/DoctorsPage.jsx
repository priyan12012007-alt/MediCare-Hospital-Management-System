import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, Search } from 'lucide-react';
import PortalLayout from '../components/PortalLayout';
import DoctorCard from '../components/DoctorCard';
import { doctorAPI } from '../services/api';

const SPECIALIZATIONS = [
  'All',
  'Cardiologist',
  'Dermatologist',
  'Neurologist',
  'Pediatrician',
  'Orthopedic',
  'General Physician',
  'Gynecologist',
];

const DoctorsPage = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await doctorAPI.getAll({
          search: search.trim() || undefined,
          specialization: specialization !== 'All' ? specialization : undefined,
        });
        if (active) {
          setDoctors(res.data.doctors || []);
        }
      } catch (err) {
        if (active) {
          setError('Unable to load doctors list. Please make sure the backend server is running.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, specialization]);

  const handleBook = (doctor) => {
    navigate(`/book-appointment?doctorId=${doctor._id}`);
  };

  return (
    <PortalLayout
      title="Doctors Directory"
      subtitle="Browse fictional specialists by department and book an appointment"
    >
      {/* Search and Filter Controls */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="form-grid" style={{ alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="doctor-search">
              Search Doctor or Qualification
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={17}
                color="#64748b"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="doctor-search"
                type="text"
                className="form-control"
                style={{ paddingLeft: '2.35rem' }}
                placeholder="Search by name, specialty, or degree..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="spec-filter">
              Filter by Specialization
            </label>
            <div style={{ position: 'relative' }}>
              <Filter
                size={17}
                color="#64748b"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <select
                id="spec-filter"
                className="form-control"
                style={{ paddingLeft: '2.35rem' }}
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
              >
                {SPECIALIZATIONS.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
          {SPECIALIZATIONS.map((spec) => (
            <button
              key={spec}
              type="button"
              className={`btn btn-sm ${specialization === spec ? 'btn-primary' : 'btn-soft'}`}
              onClick={() => setSpecialization(spec)}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Finding available doctors...</span>
        </div>
      ) : doctors.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3 style={{ marginBottom: '0.4rem' }}>No Matching Doctors Found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Try clearing your search term or selecting another specialization.
          </p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearch('');
              setSpecialization('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} onBook={handleBook} />
          ))}
        </div>
      )}
    </PortalLayout>
  );
};

export default DoctorsPage;
