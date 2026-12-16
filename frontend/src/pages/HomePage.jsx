import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Brain,
  CalendarPlus,
  Clock,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DoctorCard from '../components/DoctorCard';
import { doctorAPI } from '../services/api';
import heroHospitalImg from '../assets/hero-hospital.svg';

const SERVICES = [
  {
    icon: HeartPulse,
    title: 'Cardiology & Heart Care',
    desc: 'Preventive heart screenings, ECG diagnostics, and hypertension management by board-certified cardiologists.',
  },
  {
    icon: Brain,
    title: 'Neurology Clinic',
    desc: 'Comprehensive evaluation for migraines, sleep disorders, neuropathy, and neurological wellness.',
  },
  {
    icon: Users,
    title: 'Pediatrics & Family Care',
    desc: 'Gentle child checkups, immunization guidance, and routine developmental consultations.',
  },
  {
    icon: Activity,
    title: 'Orthopedics & Rehab',
    desc: 'Joint health, sports injury care, posture assessment, and personalized mobility recovery plans.',
  },
  {
    icon: Sparkles,
    title: 'Dermatology',
    desc: 'Clinical skin evaluations, allergy patch testing, and evidence-based dermatologic treatments.',
  },
  {
    icon: Stethoscope,
    title: 'General & Preventive Medicine',
    desc: 'Same-week primary care visits, annual physicals, and coordinated specialist referrals.',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: ShieldCheck,
    title: 'Patient-First Care Standards',
    desc: 'Clear communication, respectful consultations, and transparent treatment plans at every step.',
  },
  {
    icon: Clock,
    title: 'Fast Appointment Scheduling',
    desc: 'Browse real doctor availability online and book confirmed time slots in under two minutes.',
  },
  {
    icon: Award,
    title: 'Experienced Specialists',
    desc: 'Multi-specialty physicians across 7+ medical departments collaborating under one roof.',
  },
];

const HomePage = () => {
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      try {
        const res = await doctorAPI.getAll();
        if (active) {
          setFeaturedDoctors((res.data.doctors || []).slice(0, 3));
        }
      } catch (err) {
        if (active) {
          setDoctorError('Could not load featured doctors right now. Start the backend server to view live doctors.');
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };
    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  const handleBookDoctor = (doctor) => {
    navigate(`/book-appointment?doctorId=${doctor._id}`);
  };

  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="section-pill">
              <HeartPulse size={14} /> MediCare Medical Center
            </span>
            <h1 className="hero-title">
              Your Health, <span>Our Priority.</span>
            </h1>
            <p className="hero-desc">
              Welcome to MediCare Hospital Management System. Access trusted medical specialists,
              schedule appointments effortlessly, and manage your healthcare journey from one clean
              patient portal.
            </p>
            <div className="hero-actions">
              <Link to="/book-appointment" className="btn btn-primary">
                <CalendarPlus size={18} />
                Book Appointment
              </Link>
              <Link to="/doctors" className="btn btn-outline">
                <Stethoscope size={18} />
                View Doctors
              </Link>
            </div>
            <div className="hero-metrics">
              <div className="metric-chip">
                <strong>7+</strong>
                <span>Medical Specialties</span>
              </div>
              <div className="metric-chip">
                <strong>24/7</strong>
                <span>Patient Support Desk</span>
              </div>
              <div className="metric-chip">
                <strong>100%</strong>
                <span>Digital Booking Flow</span>
              </div>
            </div>
          </div>

          <div>
            <img
              src={heroHospitalImg}
              alt="MediCare modern hospital campus illustration"
              style={{
                width: '100%',
                borderRadius: '24px',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-color)',
              }}
            />
          </div>
        </div>
      </section>

      {/* About Our Hospital */}
      <section id="about-us" className="section-pad" style={{ background: '#ffffff' }}>
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '2.5rem' }}>
            <div>
              <span className="section-pill">About Our Hospital</span>
              <h2 style={{ fontSize: 'clamp(1.6rem, 2.6vw, 2.2rem)', marginBottom: '1rem' }}>
                Modern Healthcare Built Around Clarity & Compassion
              </h2>
              <p style={{ marginBottom: '1rem' }}>
                MediCare Hospital is a multi-specialty community healthcare center dedicated to
                providing accessible outpatient consultations, preventive health checkups, and
                well-coordinated specialist care.
              </p>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                This full-stack Hospital Management System demonstrates patient registration,
                bcrypt-hashed password verification, specialist discovery, appointment booking, and
                sample medical record viewing in an approachable classroom architecture.
              </p>
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/register" className="btn btn-primary">
                  Create Patient Account
                </Link>
                <Link to="/dashboard" className="btn btn-soft">
                  Explore Patient Portal
                </Link>
              </div>
            </div>

            <div className="grid-2">
              <div className="card" style={{ background: 'var(--bg-soft-blue)' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>Outpatient Care</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Streamlined check-ins and scheduled doctor consultations with minimal wait times.
                </p>
              </div>
              <div className="card" style={{ background: 'var(--bg-soft-blue)' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>Diagnostic Lab</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Preventive screenings, wellness panels, and digital visit summaries.
                </p>
              </div>
              <div className="card" style={{ background: 'var(--bg-soft-blue)' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>Family Medicine</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Continuous care for children, adults, and seniors across core specialties.
                </p>
              </div>
              <div className="card" style={{ background: 'var(--bg-soft-blue)' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>24/7 Helpline</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Round-the-clock guidance for urgent triage and appointment rescheduling.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Medical Services */}
      <section id="medical-services" className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="section-pill">Our Medical Services</span>
            <h2>Specialized Departments for Every Stage of Care</h2>
            <p>
              Browse core medical departments led by experienced specialists committed to
              evidence-based treatment.
            </p>
          </div>
          <div className="grid-3">
            {SERVICES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card">
                <div className="icon-box">
                  <Icon size={24} />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.45rem' }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section-pad" style={{ background: '#ffffff' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-pill">Featured Doctors</span>
            <h2>Meet Our Caring Medical Specialists</h2>
            <p>
              Select a specialist below to book your appointment directly or explore our full
              directory.
            </p>
          </div>

          {loadingDoctors ? (
            <div className="loading-box">
              <div className="spinner" />
              <span>Loading featured doctors...</span>
            </div>
          ) : doctorError ? (
            <div className="alert alert-info">{doctorError}</div>
          ) : (
            <div className="grid-3">
              {featuredDoctors.map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} onBook={handleBookDoctor} />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
            <Link to="/doctors" className="btn btn-outline">
              View All Doctors
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us & Patient Care Info */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="section-pill">Why Choose Us</span>
            <h2>Trusted Patient Care & Streamlined Experience</h2>
            <p>
              Every detail of MediCare is designed to keep patients informed, comfortable, and in
              control of their appointments.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
            {WHY_CHOOSE_US.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card">
                <div className="icon-box">
                  <Icon size={24} />
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: '0.45rem' }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{desc}</p>
              </div>
            ))}
          </div>

          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, #0284c7, #0369a1)',
              color: '#ffffff',
              border: 'none',
              padding: '2rem',
            }}
          >
            <div className="grid-2" style={{ alignItems: 'center' }}>
              <div>
                <h3 style={{ color: '#ffffff', fontSize: '1.45rem', marginBottom: '0.6rem' }}>
                  Patient Care Information & Preparation
                </h3>
                <p style={{ color: '#e0f2fe', fontSize: '0.95rem' }}>
                  Please arrive 15 minutes before your scheduled appointment time, carry a photo ID
                  and your current medication list, and review your visit status anytime in the
                  Patient Portal.
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/appointments" className="btn" style={{ background: '#ffffff', color: '#0369a1' }}>
                  Check My Appointments
                </Link>
                <Link
                  to="/medical-records"
                  className="btn"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)' }}
                >
                  Sample Medical Records
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="section-pad" style={{ background: '#ffffff', borderTop: '1px solid var(--border-color)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-pill">Contact Information</span>
            <h2>We Are Here to Help</h2>
            <p>Reach out to our fictional hospital front desk for scheduling assistance or general inquiries.</p>
          </div>
          <div className="grid-3">
            <div className="card">
              <div className="icon-box">
                <MapPin size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>Hospital Address</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                750 Careview Medical Pkwy, Suite 100, Demo City, DC 10001
              </p>
            </div>
            <div className="card">
              <div className="icon-box">
                <Phone size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>Helpline & Emergency</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Reception: +1 (555) 019-2800
                <br />
                Emergency Desk (Fictional): +1 (555) 019-9111
              </p>
            </div>
            <div className="card">
              <div className="icon-box">
                <Mail size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>Email & Hours</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                care@medicare-demo.example
                <br />
                Mon - Sat: 08:00 AM - 08:00 PM
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <Link to="/contact" className="btn btn-primary">
              Open Contact & Help Form
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
