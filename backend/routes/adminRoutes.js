const express = require('express');
const {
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
} = require('../controllers/adminController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// Public Admin Authentication route (Admin collection only; no public registration)
router.post('/auth/login', loginAdmin);
router.all('/auth/register', rejectAdminRegistration);
router.all('/register', rejectAdminRegistration);

// All routes below require a valid ADMIN JWT verified against the Admin collection
router.use(requireAdminAuth);

router.get('/me', getAdminProfile);
router.get('/dashboard/stats', getDashboardStats);
router.get('/patients', getAdminPatients);
router.get('/appointments', getAdminAppointments);
router.patch('/appointments/:id/status', updateAppointmentStatus);
router.get('/doctors', getAdminDoctors);
router.post('/doctors', createDoctor);
router.put('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);
router.get('/medical-records', getAdminMedicalRecords);

module.exports = router;
