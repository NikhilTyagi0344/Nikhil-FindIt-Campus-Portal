import crypto from 'crypto';
import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';
import { createNotification } from '../utils/notificationService.js';

function generateReceiptNumber() {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FND-${stamp}-${code}`;
}

/**
 * Submits a private ownership claim against an approved campus item.
 * Ownership proof is stored privately for admin verification and never exposed
 * publicly or to unrelated students.
 */
export const createClaim = asyncHandler(async (req, res) => {
  const { itemId, ownershipProof, identifyingMarks, contactPhone, lostDateApprox } = req.body;

  const item = await Item.findById(itemId);
  if (!item) {
    throw new AppError('Target item report not found.', 404);
  }

  if (item.approvalStatus !== 'approved') {
    throw new AppError('Only approved listings can receive ownership claims.', 400);
  }

  if (item.status === 'returned') {
    throw new AppError('This item has already been returned to its owner.', 400);
  }

  if (String(item.reportedBy) === String(req.user._id)) {
    throw new AppError('You cannot submit an ownership claim on your own report.', 400);
  }

  const existingActiveClaim = await Claim.findOne({
    item: item._id,
    claimant: req.user._id,
    status: { $in: ['pending', 'approved'] },
  });

  if (existingActiveClaim) {
    throw new AppError('You already have an active ownership claim for this item.', 409);
  }

  const proofImage = req.file ? `/uploads/claims/${req.file.filename}` : '';

  const claim = await Claim.create({
    item: item._id,
    claimant: req.user._id,
    ownershipProof: ownershipProof.trim(),
    identifyingMarks: identifyingMarks?.trim() || '',
    contactPhone: contactPhone?.trim() || req.user.phone || '',
    lostDateApprox: lostDateApprox || null,
    proofImage,
    receiptNumber: generateReceiptNumber(),
    timeline: [
      {
        status: 'pending',
        label: 'Claim Submitted',
        note: 'Private ownership evidence encrypted and queued for Campus Admin verification.',
        actorName: req.user.name,
        timestamp: new Date(),
      },
    ],
  });

  if (item.status === 'active') {
    item.status = 'claimed';
    await item.save({ validateBeforeSave: false });
  }

  await createNotification({
    recipient: item.reportedBy,
    type: 'claim_submitted',
    title: 'New Ownership Claim Submitted',
    message: `${req.user.name} submitted an ownership claim for "${item.title}". An admin will verify their private evidence.`,
    relatedItem: item._id,
    relatedClaim: claim._id,
  });

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'CLAIM_SUBMITTED',
    entityType: 'Claim',
    entityId: claim._id,
    details: `Submitted ownership claim for "${item.title}"`,
    req,
  });

  res.status(201).json({
    success: true,
    message: 'Ownership claim submitted privately for admin verification.',
    claim,
  });
});

/**
 * Returns claims submitted by the student (with full private proof) and claims
 * received on items the student reported (with sensitive proof redacted).
 */
export const getMyClaims = asyncHandler(async (req, res) => {
  const myItems = await Item.find({ reportedBy: req.user._id }).select('_id').lean();
  const myItemIds = myItems.map((item) => item._id);

  const [submittedClaims, receivedClaimsRaw] = await Promise.all([
    Claim.find({ claimant: req.user._id })
      .sort({ createdAt: -1 })
      .populate('item', 'title type category colour location images status approvalStatus dateLostOrFound')
      .lean(),
    Claim.find({ item: { $in: myItemIds } })
      .sort({ createdAt: -1 })
      .populate('item', 'title type category location images status')
      .populate('claimant', 'name department studentId avatarColor')
      .lean(),
  ]);

  // Redact private ownership proof when showing incoming claims to non-admin finders.
  const receivedClaims = receivedClaimsRaw.map((claim) => ({
    _id: claim._id,
    item: claim.item,
    claimant: claim.claimant,
    status: claim.status,
    adminNotes: claim.adminNotes,
    createdAt: claim.createdAt,
    reviewedAt: claim.reviewedAt,
    privacyNotice: 'Private ownership evidence is encrypted from public view and reviewed by Campus Admin.',
  }));

  res.status(200).json({
    success: true,
    submittedClaims,
    receivedClaims,
  });
});

/**
 * Allows a student to withdraw their pending claim prior to admin verification.
 */
export const withdrawClaim = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id);
  if (!claim) {
    throw new AppError('Claim not found.', 404);
  }

  if (String(claim.claimant) !== String(req.user._id)) {
    throw new AppError('Only the claimant can withdraw this claim.', 403);
  }

  if (claim.status !== 'pending') {
    throw new AppError('Only pending claims can be withdrawn.', 400);
  }

  claim.status = 'withdrawn';
  claim.timeline.push({
    status: 'withdrawn',
    label: 'Claim Withdrawn',
    note: 'Withdrawn by student prior to admin verification.',
    actorName: req.user.name,
    timestamp: new Date(),
  });
  await claim.save();

  // Revert item back to active if no other pending claims remain.
  const remainingPending = await Claim.countDocuments({
    item: claim.item,
    status: 'pending',
  });
  if (remainingPending === 0) {
    await Item.findOneAndUpdate(
      { _id: claim.item, status: 'claimed' },
      { status: 'active' }
    );
  }

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'CLAIM_WITHDRAWN',
    entityType: 'Claim',
    entityId: claim._id,
    details: 'Student withdrew pending ownership claim',
    req,
  });

  res.status(200).json({
    success: true,
    message: 'Ownership claim withdrawn.',
    claim,
  });
});

/**
 * Fetches single claim details strictly for the claimant or a portal admin.
 */
export const getClaimById = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id)
    .populate('item', 'title type category colour brand location images status handoverLocation')
    .populate('claimant', 'name email studentId department phone');

  if (!claim) {
    throw new AppError('Claim not found.', 404);
  }

  const isClaimant = String(claim.claimant?._id) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isClaimant && !isAdmin) {
    throw new AppError('Private ownership evidence is restricted to the claimant and administrators.', 403);
  }

  res.status(200).json({ success: true, claim });
});

/**
 * Generates an official structured handover receipt for approved ownership claims.
 */
export const getClaimReceipt = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id)
    .populate('item', 'title type category colour brand location handoverLocation dateLostOrFound')
    .populate('claimant', 'name email studentId department phone')
    .populate('reviewedBy', 'name studentId email');

  if (!claim) {
    throw new AppError('Claim not found.', 404);
  }

  const isClaimant = String(claim.claimant?._id) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isClaimant && !isAdmin) {
    throw new AppError('Receipt access is restricted to the verified claimant and administrators.', 403);
  }

  if (claim.status !== 'approved') {
    throw new AppError('Official claim receipts are issued once an ownership claim is approved.', 400);
  }

  res.status(200).json({
    success: true,
    receipt: {
      receiptNumber: claim.receiptNumber || `FND-${String(claim._id).slice(-6).toUpperCase()}`,
      issuedAt: claim.reviewedAt || claim.updatedAt,
      submittedAt: claim.createdAt,
      item: claim.item,
      claimant: claim.claimant,
      verifiedBy: claim.reviewedBy || { name: 'Campus Admin Desk', studentId: 'ADMIN001' },
      adminNotes: claim.adminNotes,
      handoverLocation: claim.item?.handoverLocation || 'Campus Security Desk (Main Gate)',
    },
  });
});
