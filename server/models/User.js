import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { USER_ROLES } from '../config/constants.js';

const AVATAR_PALETTE = ['#4F46E5', '#2563EB', '#10B981', '#0F172A', '#6366F1', '#0284C7'];

/**
 * User model storing both campus students and portal administrators.
 * Password hashes are excluded from queries by default (select: false) to prevent
 * accidental exposure in API payloads.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Campus email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'student',
    },
    studentId: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'Computer Science & Engineering',
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Bio cannot exceed 300 characters'],
    },
    avatarColor: {
      type: String,
      default: () => AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)],
    },
    avatarImage: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    searchHistory: {
      type: [String],
      default: [],
    },
    savedSearches: {
      type: [
        {
          name: { type: String, trim: true, maxlength: 60 },
          filters: {
            q: { type: String, default: '' },
            type: { type: String, default: 'all' },
            category: { type: String, default: 'all' },
            location: { type: String, default: 'all' },
            status: { type: String, default: 'all' },
          },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    preferences: {
      theme: {
        type: String,
        enum: ['light', 'dark', 'system'],
        default: 'system',
      },
      matchAlerts: {
        type: Boolean,
        default: true,
      },
      claimAlerts: {
        type: Boolean,
        default: true,
      },
      statusUpdates: {
        type: Boolean,
        default: true,
      },
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index optimizes Admin Student Management filters by role and account status.
userSchema.index({ role: 1, isActive: 1, createdAt: -1 });

/**
 * Hash plain-text passwords using bcrypt with a cost factor of 12 before saving.
 * Guarded by isModified('password') so profile updates do not double-hash passwords.
 */
userSchema.pre('save', async function hashPasswordIfChanged(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

/**
 * Constant-time bcrypt password verification helper for login and password changes.
 */
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
