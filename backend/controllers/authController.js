const bcrypt = require('bcryptjs');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const buildSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  dateOfBirth: user.dateOfBirth,
  gender: user.gender,
  address: user.address,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * POST /api/auth/register
 * Registers a new patient account with bcryptjs password hashing.
 * Does NOT generate JWT or session tokens.
 */
const registerPatient = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      password,
      confirmPassword,
      role,
    } = req.body;

    if (role && String(role).toUpperCase() !== 'PATIENT') {
      return res.status(400).json({
        success: false,
        message: 'Public registration only allows the PATIENT role.',
      });
    }

    if (
      !name ||
      !email ||
      !phone ||
      !dateOfBirth ||
      !gender ||
      !address ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'All registration fields are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and Confirm Password do not match.',
      });
    }

    const parsedDob = new Date(dateOfBirth);
    if (Number.isNaN(parsedDob.getTime()) || parsedDob > new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date of birth in the past.',
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      dateOfBirth: parsedDob,
      gender,
      address: String(address).trim(),
      password: hashedPassword,
      role: 'PATIENT',
    });

    return res.status(201).json({
      success: true,
      message: 'Patient registration successful.',
      demoNotice:
        'Educational demo: password hashed with bcryptjs. No JWT or session token is issued.',
      user: buildSafeUser(newUser),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Verifies email and password using bcryptjs.compare().
 * Does NOT generate JWT, access tokens, refresh tokens, or sessions.
 */
const loginPatient = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      demoNotice:
        'Educational demo only: credentials verified via bcrypt.compare(). Subsequent requests are not token- or session-authenticated.',
      user: buildSafeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  registerPatient,
  loginPatient,
  buildSafeUser,
};
