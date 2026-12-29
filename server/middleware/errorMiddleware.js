/**
 * Custom operational error class allowing controllers to throw explicit HTTP
 * status codes while keeping unexpected runtime faults cleanly separated.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Catch-all middleware for unmatched API routes.
 */
export function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized Express error handler normalizing Mongoose, JWT, Multer, and
 * application errors into consistent JSON responses.
 */
export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Invalid MongoDB ObjectId syntax
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'resource'} identifier`;
  }

  // MongoDB duplicate unique key violation (e.g. email or studentId already registered)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    message = `An account or record with that ${duplicateField} already exists`;
  }

  // Mongoose schema validation error aggregation
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join('. ');
  }

  // JWT expiration or tampering errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please log in again.';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  // Multer upload limit or file count violations
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Uploaded image exceeds the maximum allowed size of 5 MB.';
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
    statusCode = 400;
    message = 'Too many images uploaded. Maximum 4 photos per item are allowed.';
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors ? { errors: err.errors } : {}),
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500 ? { stack: err.stack } : {}),
  });
}
