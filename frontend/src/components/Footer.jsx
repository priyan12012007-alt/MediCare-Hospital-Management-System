import { Link } from 'react-router-dom';
import { HeartPulse, Mail, MapPin, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.9rem' }}>
              <div className="brand-badge">
                <HeartPulse size={20} />
              </div>
              <div>
                <strong style={{ color: '#ffffff', fontSize: '1.08rem' }}>MediCare HMS</strong>
                <div style={{ fontSize: '0.75rem', color: '#7dd3fc' }}>
                  Hospital Management System
                </div>
              </div>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', maxWidth: '300px' }}>
              Compassionate digital healthcare coordination, appointment scheduling, and patient portal
              learning system built with React, Express, MongoDB, and bcryptjs.
            </p>
          </div>

          <div>
            <h4 className="footer-title">Quick Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/doctors">Doctors Directory</Link></li>
              <li><Link to="/book-appointment">Book Appointment</Link></li>
              <li><Link to="/dashboard">Patient Dashboard</Link></li>
              <li><Link to="/contact">Contact & Help</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Patient & Admin Portals</h4>
            <ul className="footer-links">
              <li><Link to="/register">Patient Registration</Link></li>
              <li><Link to="/login">Patient Login</Link></li>
              <li><Link to="/admin/login">Admin Login</Link></li>
              <li><Link to="/admin/dashboard">Admin Dashboard</Link></li>
              <li><Link to="/appointments">My Appointments</Link></li>
              <li><Link to="/medical-records">Medical Records</Link></li>
              <li><Link to="/profile">My Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Hospital Contact (Fictional)</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={15} color="#38bdf8" />
                <span>750 Careview Medical Pkwy, Demo City, DC 10001</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={15} color="#38bdf8" />
                <span>+1 (555) 019-2800 (24/7 Desk)</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={15} color="#38bdf8" />
                <span>care@medicare-demo.example</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MediCare Hospital Management System. Fictional educational project.</span>
          <span>Separate Patient Demo & Admin JWT Portals</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
