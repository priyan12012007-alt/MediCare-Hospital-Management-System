import { Award, CalendarClock, DollarSign, Stethoscope } from 'lucide-react';

const DoctorCard = ({ doctor, onBook }) => {
  return (
    <article className="card doctor-card">
      <div className="doctor-photo-wrap">
        <img
          src={doctor.image || '/images/doctors/doctor-1.svg'}
          alt={doctor.name}
          className="doctor-photo"
        />
      </div>
      <div className="doctor-body">
        <span className="spec-badge">{doctor.specialization}</span>
        <h3 style={{ fontSize: '1.12rem', marginBottom: '0.2rem' }}>{doctor.name}</h3>
        <p style={{ fontSize: '0.86rem', color: 'var(--primary-dark)', fontWeight: 600 }}>
          {doctor.qualification}
        </p>

        <div className="doctor-meta">
          <div className="doctor-meta-row">
            <Award size={15} color="#0284c7" />
            <span>{doctor.experience} years experience</span>
          </div>
          <div className="doctor-meta-row">
            <CalendarClock size={15} color="#0284c7" />
            <span>{doctor.availability}</span>
          </div>
          <div className="doctor-meta-row">
            <DollarSign size={15} color="#0284c7" />
            <span>Consultation Fee: ${doctor.consultationFee}</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ marginTop: 'auto', width: '100%' }}
          onClick={() => onBook(doctor)}
        >
          <Stethoscope size={16} />
          Book Appointment
        </button>
      </div>
    </article>
  );
};

export default DoctorCard;
