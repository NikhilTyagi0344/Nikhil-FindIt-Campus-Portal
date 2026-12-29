import mongoose from 'mongoose';
import { CLAIM_STATUSES } from '../config/constants.js';

/**
 * Claim model recording student ownership claims against found (or matched) items.
 * Sensitive fields (`ownershipProof`, `identifyingMarks`, `proofImage`) are private
 * evidence strictly restricted to the claimant and portal administrators.
 */
const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: CLAIM_STATUSES,
      default: 'pending',
    },
    ownershipProof: {
      type: String,
      required: [true, 'Private ownership proof is required'],
      trim: true,
      minlength: [15, 'Please describe unique identifying details (min 15 characters)'],
      maxlength: [1500, 'Ownership proof cannot exceed 1500 characters'],
    },
    identifyingMarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Identifying marks cannot exceed 500 characters'],
    },
    proofImage: {
      type: String,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Phone cannot exceed 20 characters'],
    },
    lostDateApprox: {
      type: Date,
      default: null,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Admin notes cannot exceed 500 characters'],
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
    receiptNumber: {
      type: String,
      trim: true,
      default: '',
    },
    timeline: {
      type: [
        {
          status: { type: String, required: true },
          label: { type: String, required: true },
          note: { type: String, default: '' },
          actorName: { type: String, default: 'System' },
          timestamp: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes accelerate claim lookups per item, per student, and for the admin review queue.
claimSchema.index({ item: 1, claimant: 1 });
claimSchema.index({ claimant: 1, createdAt: -1 });
claimSchema.index({ status: 1, createdAt: -1 });
claimSchema.index({ receiptNumber: 1 }, { sparse: true });

const Claim = mongoose.model('Claim', claimSchema);
export default Claim;
