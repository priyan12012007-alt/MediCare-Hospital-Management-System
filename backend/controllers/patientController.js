const mongoose = require('mongoose');
const User = require('../models/User');
const { buildSafeUser } = require('./authController');

const DEMO_FALLBACK_EMAIL = 'demo.patient@medicare.local';

const resolvePatientLookup = async ({ patientId, email }) => {
  if (patientId) {
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return { errorStatus: 400, errorMessage: 'Invalid patientId format.' };
    }
    const user = await User.findById(patientId).select('-password');
    if (!user) {
      return { errorStatus: 404, errorMessage: 'Patient profile not found.' };
    }
    return { user };
  }

  if (email) {
    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
      '-password'
    );
    if (!user) {
      return { errorStatus: 404, errorMessage: 'Patient profile not found.' };
    }
    return { user };
  }

  // Classroom demo fallback so Postman GET/PUT without query params inspects the fictional demo patient.
  const demoUser = await User.findOne({ email: DEMO_FALLBACK_EMAIL }).select('-password');
  if (!demoUser) {
    return { errorStatus: 404, errorMessage: 'Demo patient profile not found.' };
  }
  return { user: demoUser };
};

/**
 * GET /api/patients/profile
 * Classroom demo endpoint (no JWT/session authentication).
 */
const getPatientProfile = async (req, res, next) => {
  try {
    const { patientId, email } = req.query;
    const result = await resolvePatientLookup({ patientId, email });

    if (result.errorStatus) {
      return res.status(result.errorStatus).json({
        success: false,
        message: result.errorMessage,
      });
    }

    return res.status(200).json({
      success: true,
      demoNotice:
        'Classroom demo endpoint: no session or JWT authentication is implemented.',
      patient: buildSafeUser(result.user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/patients/profile
 * Allows updating name, phone, address, and dateOfBirth only.
 * Explicitly prevents patients from changing their role.
 */
const updatePatientProfile = async (req, res, next) => {
  try {
    const { role, name, phone, address, dateOfBirth } = req.body;
    const patientId = req.body.patientId || req.query.patientId;
    const email = req.body.email || req.query.email;

    if (role !== undefined && String(role).toUpperCase() !== 'PATIENT') {
      return res.status(400).json({
        success: false,
        message: 'Patients are not permitted to change their role.',
      });
    }

    const result = await resolvePatientLookup({ patientId, email });
    if (result.errorStatus) {
      return res.status(result.errorStatus).json({
        success: false,
        message: result.errorMessage,
      });
    }

    const patient = result.user;

    if (name !== undefined) {
      if (String(name).trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters.',
        });
      }
      patient.name = String(name).trim();
    }

    if (phone !== undefined) {
      if (String(phone).trim().length < 7) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be at least 7 characters.',
        });
      }
      patient.phone = String(phone).trim();
    }

    if (address !== undefined) {
      if (String(address).trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: 'Address must be at least 5 characters.',
        });
      }
      patient.address = String(address).trim();
    }

    if (dateOfBirth !== undefined) {
      const parsedDob = new Date(dateOfBirth);
      if (Number.isNaN(parsedDob.getTime()) || parsedDob > new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid date of birth in the past.',
        });
      }
      patient.dateOfBirth = parsedDob;
    }

    await patient.save();

    return res.status(200).json({
      success: true,
      message: 'Patient profile updated successfully.',
      demoNotice:
        'Classroom demo endpoint: role changes are blocked and no JWT/session authentication is used.',
      patient: buildSafeUser(patient),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getPatientProfile,
  updatePatientProfile,
};
