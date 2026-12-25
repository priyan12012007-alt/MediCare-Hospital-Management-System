const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Admin full name is required'],
      trim: true,
      minlength: [2, 'Admin name must be at least 2 characters'],
      maxlength: [100, 'Admin name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Admin email address is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['ADMIN'],
      default: 'ADMIN',
      immutable: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'Hospital Administration',
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'admins',
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Admin', adminSchema);
