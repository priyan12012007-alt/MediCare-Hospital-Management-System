const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const { signAdminToken } = require('../middleware/adminAuth');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const APPOINTMENT_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const ALLOWED_DOCTOR_SPECIALIZATIONS = [
  'Cardiologist',
  'Dermatologist',
  'Neurologist',
  'Pediatrician',
  'Orthopedic',
  'General Physician',
  'Gynecologist',
];

const buildSafeAdmin = (admin) => ({
  _id: admin._id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
  department: admin.department,
  lastLoginAt: admin.lastLoginAt,
  createdAt: admin.createdAt,
  updatedAt: admin.updatedAt,
});

/**
 * POST /api/admin/auth/login
 * Authenticates ONLY against the separate Admin MongoDB collection using bcrypt + JWT.
 * Patient accounts stored in the User collection cannot log in here.
 */
const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Admin email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid admin email address.',
      });
    }

    const admin = await Admin.findOne({ email: normalizedEmail }).select('+password');
    if (!admin || admin.role !== 'ADMIN') {
      return res.status(401).json({
        success: false,
        message:
          'Invalid admin credentials. This portal is restricted to authorized administrators only.',
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, admin.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message:
          'Invalid admin credentials. This portal is restricted to authorized administrators only.',
      });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);

    return res.status(200).json({
      success: true,
      message: 'Admin login successful.',
      token,
      admin: buildSafeAdmin(admin),
    });
  } catch (error) {
    if (error.statusCode === 500) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
    return next(error);
  }
};

/**
 * Rejects any attempt at public admin registration.
 */
const rejectAdminRegistration = (_req, res) => {
  return res.status(403).json({
    success: false,
    message: 'Public admin registration is disabled. Admin accounts must be provisioned directly.',
  });
};

/**
 * GET /api/admin/me
 */
const getAdminProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: buildSafeAdmin(req.admin),
  });
};

/**
 * GET /api/admin/dashboard/stats
 */
const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      totalMedicalRecords,
      recentAppointments,
    ] = await Promise.all([
      User.countDocuments({ role: 'PATIENT' }),
      Doctor.countDocuments(),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'Pending' }),
      Appointment.countDocuments({ status: 'Confirmed' }),
      Appointment.countDocuments({ status: 'Completed' }),
      Appointment.countDocuments({ status: 'Cancelled' }),
      MedicalRecord.countDocuments(),
      Appointment.find()
        .populate('doctorId', 'name specialization')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        totalMedicalRecords,
      },
      recentAppointments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/patients
 */
const getAdminPatients = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = { role: 'PATIENT' };

    if (search && String(search).trim() !== '') {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const patients = await User.find(filter).select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: patients.length,
      patients,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/appointments
 */
const getAdminAppointments = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      if (!APPOINTMENT_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid appointment status filter.',
        });
      }
      filter.status = status;
    }

    if (search && String(search).trim() !== '') {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ appointmentId: regex }, { patientName: regex }, { phone: regex }];
    }

    const appointments = await Appointment.find(filter)
      .populate('doctorId', 'name specialization consultationFee')
      .populate('patientId', 'name email phone')
      .sort({ appointmentDate: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/admin/appointments/:id/status
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!APPOINTMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Pending, Confirmed, Completed, or Cancelled.',
      });
    }

    let appointment = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      appointment = await Appointment.findById(id);
    }
    if (!appointment) {
      appointment = await Appointment.findOne({ appointmentId: id });
    }

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    appointment.status = status;
    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('doctorId', 'name specialization consultationFee')
      .populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      message: `Appointment status updated to ${status}.`,
      appointment: updated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/doctors
 */
const getAdminDoctors = async (_req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/admin/doctors
 */
const createDoctor = async (req, res, next) => {
  try {
    const {
      name,
      specialization,
      qualification,
      experience,
      consultationFee,
      availability,
      image,
      bio,
    } = req.body;

    if (
      !name ||
      !specialization ||
      !qualification ||
      experience === undefined ||
      consultationFee === undefined ||
      !availability
    ) {
      return res.status(400).json({
        success: false,
        message: 'All required doctor fields must be provided.',
      });
    }

    if (!ALLOWED_DOCTOR_SPECIALIZATIONS.includes(specialization)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid medical specialization selected.',
      });
    }

    const parsedExperience = Number(experience);
    const parsedFee = Number(consultationFee);
    if (Number.isNaN(parsedExperience) || parsedExperience < 0) {
      return res.status(400).json({
        success: false,
        message: 'Experience must be a non-negative number.',
      });
    }
    if (Number.isNaN(parsedFee) || parsedFee < 0) {
      return res.status(400).json({
        success: false,
        message: 'Consultation fee must be a non-negative number.',
      });
    }

    const doctor = await Doctor.create({
      name: String(name).trim(),
      specialization,
      qualification: String(qualification).trim(),
      experience: parsedExperience,
      consultationFee: parsedFee,
      availability: String(availability).trim(),
      image: image ? String(image).trim() : '/images/doctors/doctor-1.svg',
      bio: bio ? String(bio).trim() : '',
    });

    return res.status(201).json({
      success: true,
      message: 'Doctor added successfully.',
      doctor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/admin/doctors/:id
 */
const updateDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const {
      name,
      specialization,
      qualification,
      experience,
      consultationFee,
      availability,
      image,
      bio,
    } = req.body;

    if (name !== undefined) doctor.name = String(name).trim();
    if (specialization !== undefined) {
      if (!ALLOWED_DOCTOR_SPECIALIZATIONS.includes(specialization)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid medical specialization selected.',
        });
      }
      doctor.specialization = specialization;
    }
    if (qualification !== undefined) doctor.qualification = String(qualification).trim();
    if (experience !== undefined) {
      const parsedExperience = Number(experience);
      if (Number.isNaN(parsedExperience) || parsedExperience < 0) {
        return res.status(400).json({
          success: false,
          message: 'Experience must be a non-negative number.',
        });
      }
      doctor.experience = parsedExperience;
    }
    if (consultationFee !== undefined) {
      const parsedFee = Number(consultationFee);
      if (Number.isNaN(parsedFee) || parsedFee < 0) {
        return res.status(400).json({
          success: false,
          message: 'Consultation fee must be a non-negative number.',
        });
      }
      doctor.consultationFee = parsedFee;
    }
    if (availability !== undefined) doctor.availability = String(availability).trim();
    if (image !== undefined) doctor.image = String(image).trim();
    if (bio !== undefined) doctor.bio = String(bio).trim();

    await doctor.save();

    return res.status(200).json({
      success: true,
      message: 'Doctor updated successfully.',
      doctor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/admin/doctors/:id
 */
const deleteDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const doctor = await Doctor.findByIdAndDelete(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Doctor removed successfully.',
      doctorId: id,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/medical-records
 */
const getAdminMedicalRecords = async (_req, res, next) => {
  try {
    const records = await MedicalRecord.find()
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  loginAdmin,
  rejectAdminRegistration,
  getAdminProfile,
  getDashboardStats,
  getAdminPatients,
  getAdminAppointments,
  updateAppointmentStatus,
  getAdminDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getAdminMedicalRecords,
  buildSafeAdmin,
};
