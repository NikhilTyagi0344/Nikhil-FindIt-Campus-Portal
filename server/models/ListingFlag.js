import mongoose from 'mongoose';
import { FLAG_REASONS, FLAG_STATUSES } from '../config/constants.js';

/**
 * ListingFlag model allowing students to report spam, duplicate, fake, or
 * inappropriate campus listings for moderator review.
 */
const listingFlagSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      enum: FLAG_REASONS,
      required: true,
    },
    details: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    status: {
      type: String,
      enum: FLAG_STATUSES,
      default: 'open',
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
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

// Prevent duplicate open flags from the same student on the same listing.
listingFlagSchema.index({ item: 1, reportedBy: 1 }, { unique: true });
listingFlagSchema.index({ status: 1, createdAt: -1 });

const ListingFlag = mongoose.model('ListingFlag', listingFlagSchema);
export default ListingFlag;
