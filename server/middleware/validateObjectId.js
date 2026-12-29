import mongoose from 'mongoose';
import { AppError } from './errorMiddleware.js';

/**
 * Validates route ObjectId parameters early so malformed identifiers reject
 * cleanly with HTTP 400 before hitting Mongoose queries.
 */
export function validateObjectIdParam(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!value || !mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ${paramName} parameter format.`, 400));
    }
    return next();
  };
}
