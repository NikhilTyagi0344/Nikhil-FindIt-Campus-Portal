import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT access token and returns standardized HTTP-only cookie
 * options alongside a sanitized user payload (never exposing password hashes).
 */
export function getJwtSecret() {
  return process.env.JWT_SECRET || 'findit_local_dev_jwt_secret_change_me';
}

export function generateToken(userId, role) {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
}

export function sendAuthToken(user, statusCode, res, message = 'Authenticated successfully') {
  const token = generateToken(user._id, user.role);
  const cookieDays = Number(process.env.COOKIE_EXPIRE_DAYS) || 7;

  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now() + cookieDays * 24 * 60 * 60 * 1000),
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };

  const sanitizedUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    studentId: user.studentId,
    department: user.department,
    phone: user.phone,
    bio: user.bio,
    avatarColor: user.avatarColor,
    avatarImage: user.avatarImage || '',
    isActive: user.isActive,
    preferences: user.preferences,
    createdAt: user.createdAt,
  };

  return res
    .status(statusCode)
    .cookie('findit_token', token, cookieOptions)
    .json({
      success: true,
      message,
      token,
      user: sanitizedUser,
    });
}
