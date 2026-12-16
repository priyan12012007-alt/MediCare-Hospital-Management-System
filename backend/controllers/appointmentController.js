const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

/**
 * Generate a readable unique appointment ID (e.g., APT-482910).
 */
const generateAppointmentId = async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = Math.floor(100000 + Math.random() * 900000);
    const candidate = `APT-${code}`;
    const exists = await Appointment.exists({ appointmentId: candidate });
    if (!exists) {
      return candidate;
    }
  }
  return `APT-${Date.now().toString().slice(-6)}`;
};

/**
 * Parse a YYYY-MM-DD or ISO string into a UTC-normalized date-only comparison
 * against today's date so users cannot book dates in the past.
 */
const parseAndValidateFutureOrTodayDate = (dateInput) => {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, message: 'Invalid appointment date format.' };
  }

  const inputDateOnly = new Date(dateInput);
  inputDateOnly.setUTCHours(0, 0, 0, 0);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const todayUtcMidnight = new Date(`${todayStr}T00:00:00.000Z`);

  if (inputDateOnly < todayUtcMidnight) {
    return { valid: false, message: 'Appointment date cannot be in the past.' };
  }

  return { valid: true, date: inputDateOnly };
};

const findAppointmentByAnyId = async (idParam) => {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    const byObjectId = await Appointment.findById(idParam).populate('doctorId');
    if (byObjectId) return byObjectId;
  }
  return Appointment.findOne({ appointmentId: idParam }).populate('doctorId');
};

/**
 * POST /api/appointments
 */
const createAppointment = async (req, res, next) => {
  try {
    const {
      patientId,
      patientName,
      phone,
      doctorId,
      appointmentDate,
      appointmentTime,
      reason,
    } = req.body;

    if (!patientName || !phone || !doctorId || !appointmentDate || !appointmentTime || !reason) {
      return res.status(400).json({
        success: false,
        message: 'All appointment fields are required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor selection.',
      });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Selected doctor not found.',
      });
    }

    const dateCheck = parseAndValidateFutureOrTodayDate(appointmentDate);
    if (!dateCheck.valid) {
      return res.status(400).json({
        success: false,
        message: dateCheck.message,
      });
    }

    const appointmentId = await generateAppointmentId();
    const safePatientId =
      patientId && mongoose.Types.ObjectId.isValid(patientId) ? patientId : null;

    const appointment = await Appointment.create({
      appointmentId,
      patientId: safePatientId,
      patientName: String(patientName).trim(),
      phone: String(phone).trim(),
      doctorId: doctor._id,
      appointmentDate: dateCheck.date,
      appointmentTime: String(appointmentTime).trim(),
      reason: String(reason).trim(),
      status: 'Pending',
    });

    const populated = await Appointment.findById(appointment._id).populate('doctorId');

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/appointments
 * Optional filters: ?patientId=... & ?status=...
 */
const getAppointments = async (req, res, next) => {
  try {
    const { patientId, status } = req.query;
    const filter = {};

    if (patientId) {
      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid patientId filter.',
        });
      }
      filter.patientId = patientId;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate('doctorId')
      .sort({ appointmentDate: 1, createdAt: -1 });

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
 * GET /api/appointments/:id
 */
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await findAppointmentByAnyId(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/appointments/:id/cancel
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await findAppointmentByAnyId(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Appointment is already cancelled.',
      });
    }

    if (appointment.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Completed appointments cannot be cancelled.',
      });
    }

    appointment.status = 'Cancelled';
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  getAppointmentById,
  cancelAppointment,
};
