import User from '../models/User.js';
import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendAuthToken } from '../utils/tokenUtils.js';
import { logActivity } from '../utils/activityLogger.js';
import { createNotification } from '../utils/notificationService.js';

/**
 * Registers a new student account.
 * Explicitly locks role to "student" regardless of request body to prevent
 * privilege escalation during public signup.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, studentId, department, phone } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedStudentId = studentId.toUpperCase().trim();

  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { studentId: normalizedStudentId }],
  });

  if (existing) {
    throw new AppError(
      existing.email === normalizedEmail
        ? 'An account with this campus email already exists.'
        : 'This Student ID / Roll Number is already registered.',
      409
    );
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'student',
    studentId: normalizedStudentId,
    department: department?.trim() || 'Computer Science & Engineering',
    phone: phone?.trim() || '',
    lastLoginAt: new Date(),
  });

  await createNotification({
    recipient: user._id,
    type: 'system',
    title: 'Welcome to FindIt Campus Portal',
    message:
      'Your student account is ready. Report lost or found items and let Smart Matching reunite them.',
  });

  await logActivity({
    actor: user._id,
    actorName: user.name,
    actorRole: user.role,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    details: `Registered student account ${user.studentId} (${user.email})`,
    req,
  });

  return sendAuthToken(user, 201, res, 'Account created successfully');
});

/**
 * Authenticates a student or administrator by email or student ID.
 * Supports optional `portal` field ("admin" | "student") so the dedicated Admin
 * Login page rejects non-admin accounts cleanly before issuing a session.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password, portal } = req.body;
  const identifier = email.trim();

  const user = await User.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { studentId: identifier.toUpperCase() },
    ],
  }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid credentials. Please check your email/ID and password.', 401);
  }

  if (!user.isActive) {
    throw new AppError(
      'Your account is currently suspended. Please contact the Campus Admin Desk.',
      403
    );
  }

  if (portal === 'admin' && user.role !== 'admin') {
    throw new AppError('Administrator privileges are required to sign into the Admin Portal.', 403);
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  await logActivity({
    actor: user._id,
    actorName: user.name,
    actorRole: user.role,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user._id,
    details: `${user.role === 'admin' ? 'Administrator' : 'Student'} signed in via ${portal || 'standard'} portal`,
    req,
  });

  return sendAuthToken(user, 200, res, 'Signed in successfully');
});

/**
 * Clears the HTTP-only authentication cookie cleanly.
 */
export const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await logActivity({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'USER_LOGOUT',
      entityType: 'User',
      entityId: req.user._id,
      details: `${req.user.name} signed out`,
      req,
    });
  }

  res
    .cookie('findit_token', '', {
      httpOnly: true,
      expires: new Date(0),
      sameSite: 'lax',
      path: '/',
    })
    .status(200)
    .json({ success: true, message: 'Logged out successfully' });
});

/**
 * Returns the authenticated user's profile and live summary counters.
 */
export const getMe = asyncHandler(async (req, res) => {
  const [unreadNotifications, reportsCount, claimsCount, bookmarksCount] = await Promise.all([
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    Item.countDocuments({ reportedBy: req.user._id }),
    Claim.countDocuments({ claimant: req.user._id }),
    Bookmark.countDocuments({ user: req.user._id }),
  ]);

  res.status(200).json({
    success: true,
    user: req.user,
    counts: {
      unreadNotifications,
      reportsCount,
      claimsCount,
      bookmarksCount,
    },
  });
});

/**
 * Verifies the user's current password and updates to a new bcrypt-hashed password.
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 401);
  }

  if (currentPassword === newPassword) {
    throw new AppError('New password must differ from your current password.', 400);
  }

  user.password = newPassword;
  await user.save();

  await logActivity({
    actor: user._id,
    actorName: user.name,
    actorRole: user.role,
    action: 'PASSWORD_CHANGED',
    entityType: 'User',
    entityId: user._id,
    details: 'User updated account password',
    req,
  });

  return sendAuthToken(user, 200, res, 'Password updated successfully');
});
