const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');

dotenv.config();

const FICTIONAL_DOCTORS = [
  {
    name: 'Dr. Elena Vance',
    specialization: 'Cardiologist',
    qualification: 'MD, FACC (Cardiology)',
    experience: 14,
    consultationFee: 150,
    availability: 'Mon - Fri | 09:00 AM - 02:00 PM',
    image: '/images/doctors/doctor-1.svg',
    bio: 'Specializes in preventive cardiology, echocardiography, and hypertension management.',
  },
  {
    name: 'Dr. Marcus Chen',
    specialization: 'Dermatologist',
    qualification: 'MD, Board Certified in Dermatology',
    experience: 10,
    consultationFee: 120,
    availability: 'Mon, Wed, Fri | 10:00 AM - 04:00 PM',
    image: '/images/doctors/doctor-2.svg',
    bio: 'Focuses on clinical dermatology, skin allergy testing, and non-invasive dermatologic care.',
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Neurologist',
    qualification: 'MD, DM (Neurology)',
    experience: 12,
    consultationFee: 160,
    availability: 'Tue - Sat | 09:30 AM - 03:30 PM',
    image: '/images/doctors/doctor-3.svg',
    bio: 'Treats migraine disorders, peripheral neuropathy, and general neurological conditions.',
  },
  {
    name: 'Dr. Samuel Brooks',
    specialization: 'Pediatrician',
    qualification: 'MD, FAAP (Pediatrics)',
    experience: 11,
    consultationFee: 100,
    availability: 'Mon - Sat | 08:30 AM - 01:30 PM',
    image: '/images/doctors/doctor-4.svg',
    bio: 'Dedicated to newborn care, childhood immunizations, and adolescent wellness checkups.',
  },
  {
    name: 'Dr. Hannah Alvarez',
    specialization: 'Orthopedic',
    qualification: 'MS (Orthopedics), Sports Medicine Fellowship',
    experience: 15,
    consultationFee: 140,
    availability: 'Mon - Thu | 11:00 AM - 05:00 PM',
    image: '/images/doctors/doctor-5.svg',
    bio: 'Experienced in joint preservation, sports injury rehabilitation, and posture alignment.',
  },
  {
    name: 'Dr. David Kim',
    specialization: 'General Physician',
    qualification: 'MBBS, MD (Internal Medicine)',
    experience: 9,
    consultationFee: 85,
    availability: 'Mon - Sat | 09:00 AM - 05:00 PM',
    image: '/images/doctors/doctor-6.svg',
    bio: 'Provides primary care consultations, preventive screenings, and chronic illness follow-ups.',
  },
  {
    name: 'Dr. Clara Bennett',
    specialization: 'Gynecologist',
    qualification: 'MD, FACOG (Obstetrics & Gynecology)',
    experience: 13,
    consultationFee: 135,
    availability: 'Tue - Fri | 10:00 AM - 04:00 PM',
    image: '/images/doctors/doctor-7.svg',
    bio: 'Committed to comprehensive women’s health, prenatal guidance, and routine screenings.',
  },
  {
    name: 'Dr. Liam O’Connor',
    specialization: 'Cardiologist',
    qualification: 'MD, PhD (Interventional Cardiology)',
    experience: 16,
    consultationFee: 170,
    availability: 'Wed - Sat | 01:00 PM - 06:00 PM',
    image: '/images/doctors/doctor-8.svg',
    bio: 'Specializes in cardiac risk assessment, stress testing, and lipid management.',
  },
];

/**
 * Seed initial fictional data only when collections are empty.
 */
const seedDatabaseIfEmpty = async () => {
  const doctorCount = await Doctor.countDocuments();
  let doctors = [];

  if (doctorCount === 0) {
    doctors = await Doctor.insertMany(FICTIONAL_DOCTORS);
    console.log(`Seeded ${doctors.length} fictional doctors.`);
  } else {
    doctors = await Doctor.find().sort({ createdAt: 1 });
  }

  let demoPatient = await User.findOne({ email: 'demo.patient@medicare.local' });
  if (!demoPatient) {
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    demoPatient = await User.create({
      name: 'Jordan Taylor',
      email: 'demo.patient@medicare.local',
      phone: '555-0148',
      dateOfBirth: new Date('1996-05-14'),
      gender: 'Other',
      address: '420 Willow Creek Blvd, Demo City, DC 10001',
      password: hashedPassword,
      role: 'PATIENT',
    });
    console.log('Seeded fictional demo patient (demo.patient@medicare.local).');
  }

  const defaultAdminEmail = (process.env.ADMIN_EMAIL || 'admin@medicare.local')
    .trim()
    .toLowerCase();
  const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345!';
  const defaultAdminName = (process.env.ADMIN_NAME || 'System Administrator').trim();
  const defaultAdminDepartment = (
    process.env.ADMIN_DEPARTMENT || 'Hospital Administration'
  ).trim();

  const existingAdmin = await Admin.findOne({ email: defaultAdminEmail });
  if (!existingAdmin) {
    const hashedAdminPassword = await bcrypt.hash(defaultAdminPassword, 12);
    await Admin.create({
      name: defaultAdminName,
      email: defaultAdminEmail,
      password: hashedAdminPassword,
      role: 'ADMIN',
      department: defaultAdminDepartment,
    });
    console.log(`Seeded default admin account (${defaultAdminEmail}).`);
  }

  const appointmentCount = await Appointment.countDocuments();
  if (appointmentCount === 0 && doctors.length >= 4) {
    const today = new Date();
    const addDays = (days) => {
      const date = new Date(today);
      date.setDate(date.getDate() + days);
      date.setHours(0, 0, 0, 0);
      return date;
    };

    await Appointment.insertMany([
      {
        appointmentId: 'APT-100101',
        patientId: demoPatient._id,
        patientName: demoPatient.name,
        phone: demoPatient.phone,
        doctorId: doctors[0]._id,
        appointmentDate: addDays(3),
        appointmentTime: '10:00 AM',
        reason: 'Annual cardiac wellness check and blood pressure review',
        status: 'Confirmed',
      },
      {
        appointmentId: 'APT-100102',
        patientId: demoPatient._id,
        patientName: demoPatient.name,
        phone: demoPatient.phone,
        doctorId: doctors[5]._id,
        appointmentDate: addDays(7),
        appointmentTime: '02:30 PM',
        reason: 'Routine physical checkup and seasonal fatigue consultation',
        status: 'Pending',
      },
      {
        appointmentId: 'APT-100103',
        patientId: demoPatient._id,
        patientName: demoPatient.name,
        phone: demoPatient.phone,
        doctorId: doctors[1]._id,
        appointmentDate: addDays(-12),
        appointmentTime: '11:30 AM',
        reason: 'Mild skin rash evaluation on forearm',
        status: 'Completed',
      },
      {
        appointmentId: 'APT-100104',
        patientId: demoPatient._id,
        patientName: demoPatient.name,
        phone: demoPatient.phone,
        doctorId: doctors[4]._id,
        appointmentDate: addDays(-5),
        appointmentTime: '04:00 PM',
        reason: 'Right knee soreness after jogging (rescheduled)',
        status: 'Cancelled',
      },
    ]);
    console.log('Seeded 4 fictional sample appointments.');
  }

  const recordCount = await MedicalRecord.countDocuments();
  if (recordCount === 0 && doctors.length >= 4) {
    await MedicalRecord.insertMany([
      {
        recordId: 'REC-2026-001',
        patientId: demoPatient._id,
        doctorId: doctors[0]._id,
        visitDate: new Date('2026-09-18'),
        diagnosis: 'Routine Cardiovascular Screening — Normal Sinus Rhythm',
        prescription: 'Daily 30-minute brisk walking; maintain balanced low-sodium diet.',
        notes: 'Resting BP 118/76 mmHg. Cholesterol panel within healthy reference range. Follow up in 6 months.',
        isFictionalDemo: true,
      },
      {
        recordId: 'REC-2026-002',
        patientId: demoPatient._id,
        doctorId: doctors[1]._id,
        visitDate: new Date('2026-10-22'),
        diagnosis: 'Mild Contact Dermatitis (Fictional Sample Record)',
        prescription: 'Hydrocortisone 1% topical cream twice daily for 7 days; fragrance-free moisturizer.',
        notes: 'Advised avoiding scented detergents. Rash resolved cleanly on follow-up note.',
        isFictionalDemo: true,
      },
      {
        recordId: 'REC-2026-003',
        patientId: demoPatient._id,
        doctorId: doctors[5]._id,
        visitDate: new Date('2026-11-10'),
        diagnosis: 'Vitamin D Insufficiency & Preventive Wellness Review',
        prescription: 'Vitamin D3 1000 IU once daily with breakfast for 8 weeks.',
        notes: 'Hydration and sleep hygiene reviewed. Complete blood count normal.',
        isFictionalDemo: true,
      },
    ]);
    console.log('Seeded 3 fictional sample medical records.');
  }
};

if (require.main === module) {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital_management';
  mongoose
    .connect(mongoUri)
    .then(async () => {
      await seedDatabaseIfEmpty();
      await mongoose.disconnect();
      console.log('Database seeding finished.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabaseIfEmpty };
