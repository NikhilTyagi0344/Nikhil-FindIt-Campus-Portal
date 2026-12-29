import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from './errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getJwtSecret } from '../utils/tokenUtils.js';

/**
 * Extracts a JWT from either the HTTP-only `findit_token` cookie or an
 * `Authorization: Bearer <token>` header so browser sessions and API clients
 * authenticate seamlessly.
 */
function extractToken(req) {
  if (req.cookies?.findit_token) {
    return req.cookies.findit_token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

/**
 * Requires an authenticated, active user account before granting access.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required. Please log in to continue.', 401);
  }

  const decoded = jwt.verify(token, getJwtSecret());
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new AppError('Account no longer exists. Please log in again.', 401);
  }

  if (!user.isActive) {
    throw new AppError(
      'Your account has been suspended by a campus administrator. Contact support for assistance.',
      403
    );
  }

  req.user = user;
  next();
});

/**
 * Attaches `req.user` when a valid session exists while allowing unauthenticated
 * requests to proceed cleanly for public pages (e.g. Browse, Item Details).
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired optional tokens so public viewing never breaks.
  }

  return next();
});

/**
 * Role-based access control guard restricting endpoints to authorized roles.
 */
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(`Access denied. Required role: ${allowedRoles.join(' or ')}.`, 403)
      );
    }
    return next();
  };
}
