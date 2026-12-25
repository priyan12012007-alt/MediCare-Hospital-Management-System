const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const ADMIN_JWT_ISSUER = 'medicare-hms-admin';
const ADMIN_JWT_AUDIENCE = 'medicare-hms-admin-api';
const ADMIN_TOKEN_TYPE = 'ADMIN_ACCESS';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    const error = new Error(
      'Server JWT configuration error: JWT_SECRET must be configured with at least 16 characters.'
    );
    error.statusCode = 500;
    throw error;
  }
  return secret;
};

const signAdminToken = (admin) => {
  const secret = getJwtSecret();
  return jwt.sign(
    {
      sub: admin._id.toString(),
      email: admin.email,
      role: 'ADMIN',
      tokenType: ADMIN_TOKEN_TYPE,
    },
    secret,
    {
      algorithm: 'HS256',
      issuer: ADMIN_JWT_ISSUER,
      audience: ADMIN_JWT_AUDIENCE,
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    }
  );
};

/**
 * Express middleware that strictly authenticates ADMIN users via Bearer JWT
 * verified against the separate Admin MongoDB collection.
 * Rejects missing, expired, invalid, or non-ADMIN tokens.
 */
const requireAdminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Admin authentication required. Please sign in at /admin/login.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Admin authentication token is missing.',
      });
    }

    const secret = getJwtSecret();
    let decoded;
    try {
      decoded = jwt.verify(token, secret, {
        algorithms: ['HS256'],
        issuer: ADMIN_JWT_ISSUER,
        audience: ADMIN_JWT_AUDIENCE,
      });
    } catch (verifyError) {
      const isExpired = verifyError.name === 'TokenExpiredError';
      return res.status(401).json({
        success: false,
        message: isExpired
          ? 'Admin session has expired. Please sign in again.'
          : 'Invalid admin authentication token.',
      });
    }

    if (
      !decoded ||
      decoded.role !== 'ADMIN' ||
      decoded.tokenType !== ADMIN_TOKEN_TYPE ||
      !decoded.sub
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Administrator role is required.',
      });
    }

    // Verify the account still exists in the separate Admin collection (not User/Patient)
    const admin = await Admin.findById(decoded.sub).select('-password');
    if (!admin || admin.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Authorized admin account not found.',
      });
    }

    req.admin = admin;
    req.adminTokenPayload = decoded;
    return next();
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

module.exports = {
  ADMIN_JWT_ISSUER,
  ADMIN_JWT_AUDIENCE,
  ADMIN_TOKEN_TYPE,
  signAdminToken,
  requireAdminAuth,
};
