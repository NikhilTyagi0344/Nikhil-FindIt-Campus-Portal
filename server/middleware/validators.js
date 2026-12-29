import { body, validationResult } from 'express-validator';
import {
  CAMPUS_LOCATIONS,
  FEEDBACK_TYPES,
  FLAG_REASONS,
  ITEM_CATEGORIES,
  ITEM_TYPES,
} from '../config/constants.js';
import { AppError } from './errorMiddleware.js';

/**
 * Collects express-validator field errors and passes a structured 400 AppError
 * to the centralized error middleware.
 */
export function handleValidationErrors(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formatted = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  const error = new AppError(formatted[0]?.message || 'Validation failed', 400);
  error.errors = formatted;
  return next(error);
}

export const registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid campus email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6, max: 100 })
    .withMessage('Password must be at least 6 characters long'),
  body('studentId')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Student ID / Roll Number is required (3-30 characters)'),
  body('department')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Department must be under 100 characters'),
  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone number must be under 20 characters'),
  handleValidationErrors,
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email or Student ID is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors,
];

export const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6, max: 100 })
    .withMessage('New password must be at least 6 characters long'),
  handleValidationErrors,
];

export const profileUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('department')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Department cannot exceed 100 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone cannot exceed 20 characters'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Bio cannot exceed 300 characters'),
  handleValidationErrors,
];

export const itemValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Item name must be between 3 and 120 characters'),
  body('type')
    .isIn(ITEM_TYPES)
    .withMessage(`Item type must be one of: ${ITEM_TYPES.join(', ')}`),
  body('category')
    .isIn(ITEM_CATEGORIES)
    .withMessage('Please select a valid item category'),
  body('colour')
    .trim()
    .isLength({ min: 2, max: 40 })
    .withMessage('Primary colour is required'),
  body('brand')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 60 })
    .withMessage('Brand cannot exceed 60 characters'),
  body('location')
    .isIn(CAMPUS_LOCATIONS)
    .withMessage('Please select a valid campus location'),
  body('dateLostOrFound')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1500 })
    .withMessage('Description must be between 10 and 1500 characters'),
  body('handoverLocation')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Handover location cannot exceed 120 characters'),
  handleValidationErrors,
];

export const claimValidation = [
  body('itemId').isMongoId().withMessage('Valid item ID is required'),
  body('ownershipProof')
    .trim()
    .isLength({ min: 15, max: 1500 })
    .withMessage('Please provide at least 15 characters of private ownership proof'),
  body('identifyingMarks')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Identifying marks cannot exceed 500 characters'),
  body('contactPhone')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Contact phone cannot exceed 20 characters'),
  handleValidationErrors,
];

export const feedbackValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid contact email')
    .normalizeEmail(),
  body('type')
    .optional()
    .isIn(FEEDBACK_TYPES)
    .withMessage('Invalid feedback category'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('subject')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Subject must be between 3 and 120 characters'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 1500 })
    .withMessage('Feedback message must be between 10 and 1500 characters'),
  handleValidationErrors,
];

export const flagListingValidation = [
  body('reason')
    .isIn(FLAG_REASONS)
    .withMessage('Please select a valid reporting reason'),
  body('details')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Additional details cannot exceed 500 characters'),
  handleValidationErrors,
];

export const savedSearchValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Saved search label must be between 2 and 60 characters'),
  handleValidationErrors,
];
