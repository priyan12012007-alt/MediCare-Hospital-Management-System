const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * GET /api/doctors
 * Supports optional ?search=... and ?specialization=... filters.
 */
const getDoctors = async (req, res, next) => {
  try {
    const { search, specialization } = req.query;
    const filter = {};

    if (specialization && specialization !== 'All') {
      filter.specialization = specialization;
    }

    if (search && String(search).trim() !== '') {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { name: regex },
        { specialization: regex },
        { qualification: regex },
      ];
    }

    const doctors = await Doctor.find(filter).sort({ name: 1 });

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
 * GET /api/doctors/:id
 */
const getDoctorById = async (req, res, next) => {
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

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
};
