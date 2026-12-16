const mongoose = require('mongoose');
const MedicalRecord = require('../models/MedicalRecord');

/**
 * GET /api/medical-records
 * Security note: Only fictional demonstration records (isFictionalDemo: true)
 * are ever returned here so real patient medical data is never exposed publicly.
 */
const getMedicalRecords = async (req, res, next) => {
  try {
    const { patientId } = req.query;
    const filter = { isFictionalDemo: true };

    if (patientId) {
      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid patientId filter.',
        });
      }
      filter.patientId = patientId;
    }

    const records = await MedicalRecord.find(filter)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization qualification')
      .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      demoNotice:
        'Classroom demo: fictional sample medical records only. Public endpoints do not expose real patient records.',
      records,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMedicalRecords,
};
