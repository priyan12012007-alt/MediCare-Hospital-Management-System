import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const ContactPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div>
      <Navbar />

      <main className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="section-pill">Contact & Help</span>
            <h1>Get in Touch with MediCare Support</h1>
            <p>
              All hospital contact details below are fictional sample information for this
              educational Hospital Management System.
            </p>
          </div>

          {/* Emergency Banner */}
          <div
            className="alert"
            style={{
              background: '#fff1f2',
              borderColor: '#fecdd3',
              color: '#9f1239',
              marginBottom: '2rem',
            }}
          >
            <AlertTriangle size={22} style={{ flexShrink: 0 }} />
            <div>
              <strong>24/7 Emergency Information (Fictional Demo):</strong> For urgent medical
              emergencies in this demo scenario, call our simulated Emergency Desk at{' '}
              <strong>+1 (555) 019-9111</strong> or visit Gate B, Ground Floor Emergency Wing.
            </div>
          </div>

          <div className="grid-2" style={{ alignItems: 'start', marginBottom: '2rem' }}>
            {/* Hospital Contact Details + Working Hours */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
                  Hospital Contact Details (Fictional)
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0, flexShrink: 0 }}>
                      <MapPin size={20} />
                    </div>
                    <div>
                      <strong>Address</strong>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        750 Careview Medical Pkwy, Suite 100, Demo City, DC 10001
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0, flexShrink: 0 }}>
                      <Phone size={20} />
                    </div>
                    <div>
                      <strong>Phone Number</strong>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        Main Reception: +1 (555) 019-2800
                        <br />
                        Appointment Desk: +1 (555) 019-2840
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0, flexShrink: 0 }}>
                      <Mail size={20} />
                    </div>
                    <div>
                      <strong>Email</strong>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        care@medicare-demo.example
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0, flexShrink: 0 }}>
                      <Clock size={20} />
                    </div>
                    <div>
                      <strong>Working Hours</strong>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        Monday – Friday: 08:00 AM – 08:00 PM
                        <br />
                        Saturday: 09:00 AM – 05:00 PM
                        <br />
                        Sunday: Emergency Triage Only (24 Hours)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Google Maps Placeholder */}
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div
                  style={{
                    background: 'linear-gradient(135deg, #dbeafe 0%, #e0f2fe 100%)',
                    minHeight: '220px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1.5rem',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '50%',
                      background: '#0284c7',
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      marginBottom: '0.75rem',
                      boxShadow: '0 8px 18px rgba(2, 132, 199, 0.3)',
                    }}
                  >
                    <MapPin size={26} />
                  </div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: '0.3rem' }}>
                    Google Maps Placeholder — MediCare Campus
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', maxWidth: '340px' }}>
                    750 Careview Medical Pkwy, Demo City • Parking Garage A &amp; Outpatient Entrance
                    North
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>Send Us a Message</h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Have a question about appointments, specialists, or visiting hours? Write to us
                below.
              </p>

              {submitted && (
                <div className="alert alert-success">
                  <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                  <span>
                    Thank you! Your inquiry has been recorded in this demo interface. Our fictional
                    support desk replies within 1 business day.
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-name">Your Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    className="form-control"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={handleChange}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-email">Email Address</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    className="form-control"
                    placeholder="Appointment inquiry, department question, etc."
                    value={form.subject}
                    onChange={handleChange}
                  />
                  {errors.subject && <span className="field-error">{errors.subject}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    className="form-control"
                    placeholder="How can our team assist you?"
                    value={form.message}
                    onChange={handleChange}
                  />
                  {errors.message && <span className="field-error">{errors.message}</span>}
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <Send size={17} /> Send Inquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
