import mongoose from 'mongoose';
import {
  APPROVAL_STATUSES,
  CAMPUS_LOCATIONS,
  ITEM_CATEGORIES,
  ITEM_EXPIRY_DAYS,
  ITEM_STATUSES,
  ITEM_TYPES,
} from '../config/constants.js';

/**
 * Item model representing both Lost reports and Found item listings on campus.
 * Keeps public attributes searchable while leaving private ownership proof strictly
 * inside the Claim collection.
 */
const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [3, 'Item name must be at least 3 characters'],
      maxlength: [120, 'Item name cannot exceed 120 characters'],
    },
    type: {
      type: String,
      enum: ITEM_TYPES,
      required: [true, 'Report type (lost or found) is required'],
    },
    category: {
      type: String,
      enum: ITEM_CATEGORIES,
      required: [true, 'Category is required'],
    },
    colour: {
      type: String,
      required: [true, 'Primary colour is required'],
      trim: true,
      maxlength: [40, 'Colour cannot exceed 40 characters'],
    },
    brand: {
      type: String,
      trim: true,
      default: 'Generic / Unbranded',
      maxlength: [60, 'Brand cannot exceed 60 characters'],
    },
    location: {
      type: String,
      enum: CAMPUS_LOCATIONS,
      required: [true, 'Campus location is required'],
    },
    dateLostOrFound: {
      type: Date,
      required: [true, 'Date lost or found is required'],
    },
    description: {
      type: String,
      required: [true, 'Item description is required'],
      trim: true,
      minlength: [10, 'Please provide at least 10 characters of description'],
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    handoverLocation: {
      type: String,
      trim: true,
      default: 'Campus Security Desk (Main Gate)',
      maxlength: [120, 'Handover location cannot exceed 120 characters'],
    },
    verificationHint: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Verification prompt cannot exceed 200 characters'],
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ITEM_STATUSES,
      default: 'active',
    },
    approvalStatus: {
      type: String,
      enum: APPROVAL_STATUSES,
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Rejection reason cannot exceed 300 characters'],
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    returnedAt: {
      type: Date,
      default: null,
    },
    returnedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    viewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + ITEM_EXPIRY_DAYS * 24 * 60 * 60 * 1000),
    },
    renewalCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastRenewedAt: {
      type: Date,
      default: null,
    },
    flagsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Weighted full-text index enables fast keyword searches across key item metadata.
itemSchema.index(
  {
    title: 'text',
    description: 'text',
    brand: 'text',
    colour: 'text',
    location: 'text',
    category: 'text',
  },
  {
    weights: {
      title: 10,
      brand: 5,
      category: 4,
      colour: 3,
      location: 3,
      description: 2,
    },
    name: 'item_text_search_idx',
  }
);

// Compound indexes accelerate Browse, Lost/Found feeds, Expiry filters, Smart Matching, and Moderation.
itemSchema.index({ type: 1, approvalStatus: 1, status: 1, createdAt: -1 });
itemSchema.index({ approvalStatus: 1, status: 1, expiresAt: 1 });
itemSchema.index({ category: 1, location: 1, dateLostOrFound: -1 });
itemSchema.index({ reportedBy: 1, createdAt: -1 });
itemSchema.index({ isFlagged: -1, flagsCount: -1, createdAt: -1 });

const Item = mongoose.model('Item', itemSchema);
export default Item;
