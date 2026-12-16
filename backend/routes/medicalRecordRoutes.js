const express = require('express');
const { getMedicalRecords } = require('../controllers/medicalRecordController');

const router = express.Router();

router.get('/', getMedicalRecords);

module.exports = router;
