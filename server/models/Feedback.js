import mongoose from 'mongoose';
import { FEEDBACK_STATUSES, FEEDBACK_TYPES } from '../config/constants.js';

/**
 * Feedback model capturing student bug reports, feature suggestions, campus
 * recovery testimonials, and administrator responses.
 */
const feedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    name: {
      type: String,
      required: [true, 'Your name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
    },
    type: {
      type: String,
      enum: FEEDBACK_TYPES,
      default: 'general',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      minlength: [3, 'Subject must be at least 3 characters'],
      maxlength: 120,
    },
    message: {
      type: String,
      required: [true, 'Feedback message is required'],
      trim: true,
      minlength: [10, 'Please share at least 10 characters of feedback'],
      maxlength: 1500,
    },
    status: {
      type: String,
      enum: FEEDBACK_STATUSES,
      default: 'new',
    },
    adminReply: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

feedbackSchema.index({ status: 1, createdAt: -1 });
feedbackSchema.index({ user: 1, createdAt: -1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;
