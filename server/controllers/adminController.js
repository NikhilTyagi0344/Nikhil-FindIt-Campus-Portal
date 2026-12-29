import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import User from '../models/User.js';
import Bookmark from '../models/Bookmark.js';
import ActivityLog from '../models/ActivityLog.js';
import Feedback from '../models/Feedback.js';
import ListingFlag from '../models/ListingFlag.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { deleteUploadedFile } from '../middleware/uploadMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findSmartMatches } from '../utils/smartMatcher.js';
import { logActivity } from '../utils/activityLogger.js';
import { createBulkNotifications, createNotification } from '../utils/notificationService.js';
import { scanOrphanedUploads } from '../utils/uploadCleanup.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

/**
 * Escapes CSV cell values per RFC 4180 and neutralizes formula injection prefixes.
 */
function toCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Computes real-time MongoDB analytics for the Admin Dashboard: KPIs, monthly trends,
 * category breakdown, and campus hotspot locations.
 */
export const getAnalytics = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalStudents,
    activeStudents,
    totalItems,
    pendingItems,
    approvedItems,
    rejectedItems,
    returnedItems,
    lostCount,
    foundCount,
    totalClaims,
    pendingClaims,
    approvedClaims,
    monthlyAggregation,
    categoryAggregation,
    locationAggregation,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', isActive: true }),
    Item.countDocuments(),
    Item.countDocuments({ approvalStatus: 'pending' }),
    Item.countDocuments({ approvalStatus: 'approved' }),
    Item.countDocuments({ approvalStatus: 'rejected' }),
    Item.countDocuments({ status: 'returned' }),
    Item.countDocuments({ type: 'lost' }),
    Item.countDocuments({ type: 'found' }),
    Claim.countDocuments({ status: { $ne: 'withdrawn' } }),
    Claim.countDocuments({ status: 'pending' }),
    Claim.countDocuments({ status: 'approved' }),
    Item.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          lost: { $sum: { $cond: [{ $eq: ['$type', 'lost'] }, 1, 0] } },
          found: { $sum: { $cond: [{ $eq: ['$type', 'found'] }, 1, 0] } },
          returned: { $sum: { $cond: [{ $eq: ['$status', 'returned'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Item.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Item.aggregate([
      { $group: { _id: '$location', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 7 },
    ]),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyReports = monthlyAggregation.map((entry) => ({
    month: `${monthNames[entry._id.month - 1]} ${String(entry._id.year).slice(-2)}`,
    lost: entry.lost,
    found: entry.found,
    returned: entry.returned,
  }));

  const categoryDistribution = categoryAggregation.map((entry) => ({
    name: entry._id,
    value: entry.count,
  }));

  const locationHotspots = locationAggregation.map((entry) => ({
    location: entry._id,
    reports: entry.count,
  }));

  const recoveryPercentage =
    approvedItems > 0 ? Math.round((returnedItems / approvedItems) * 100) : 0;

  res.status(200).json({
    success: true,
    analytics: {
      kpis: {
        totalStudents,
        activeStudents,
        totalItems,
        pendingItems,
        approvedItems,
        rejectedItems,
        returnedItems,
        lostCount,
        foundCount,
        totalClaims,
        pendingClaims,
        approvedClaims,
        recoveryPercentage,
      },
      monthlyReports,
      categoryDistribution,
      locationHotspots,
    },
  });
});

/**
 * Lists all reports (including pending and rejected) for administrative moderation.
 */
export const getAdminItems = asyncHandler(async (req, res) => {
  const { approvalStatus, status, type, q, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (approvalStatus && approvalStatus !== 'all') filter.approvalStatus = approvalStatus;
  if (status && status !== 'all') filter.status = status;
  if (type && type !== 'all') filter.type = type;
  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { location: regex }, { category: regex }, { brand: regex }];
  }

  const { page: pageNum, limit: pageSize, skip } = parsePagination(req.query, 20, 100);

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate('reportedBy', 'name email studentId department')
      .lean(),
    Item.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    items,
    pagination: buildPaginationMeta(total, pageNum, pageSize),
  });
  });
});

/**
 * Approves or rejects a student report and alerts the reporter (plus Smart Matches on approval).
 */
export const reviewItem = asyncHandler(async (req, res) => {
  const { approvalStatus, rejectionReason = '' } = req.body;
  if (!['approved', 'rejected'].includes(approvalStatus)) {
    throw new AppError('Approval status must be either approved or rejected.', 400);
  }

  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  item.approvalStatus = approvalStatus;
  item.approvedBy = req.user._id;
  item.rejectionReason = approvalStatus === 'rejected' ? rejectionReason.trim() : '';
  await item.save();

  await createNotification({
    recipient: item.reportedBy,
    type: approvalStatus === 'approved' ? 'report_approved' : 'report_rejected',
    title: approvalStatus === 'approved' ? 'Report Approved & Published' : 'Report Needs Revision',
    message:
      approvalStatus === 'approved'
        ? `Your ${item.type} report "${item.title}" is now live on the campus portal.`
        : `Your report "${item.title}" was rejected: ${item.rejectionReason || 'Insufficient details.'}`,
    relatedItem: item._id,
  });

  // Upon approval, notify matched opposite-type owners of strong matches.
  if (approvalStatus === 'approved') {
    const oppositeCandidates = await Item.find({
      type: item.type === 'lost' ? 'found' : 'lost',
      approvalStatus: 'approved',
      status: { $ne: 'returned' },
    }).lean();

    const matches = findSmartMatches(item.toObject(), oppositeCandidates, 3).filter(
      (m) => m.score >= 60
    );

    if (matches.length > 0) {
      await createBulkNotifications(
        matches
          .filter((m) => String(m.item.reportedBy) !== String(item.reportedBy))
          .map((m) => ({
            recipient: m.item.reportedBy,
            type: 'match_found',
            title: `${m.score}% Smart Match Alert`,
            message: `Newly approved ${item.type} item "${item.title}" closely matches your report "${m.item.title}".`,
            relatedItem: item._id,
          }))
      );
    }
  }

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: approvalStatus === 'approved' ? 'ITEM_APPROVED' : 'ITEM_REJECTED',
    entityType: 'Item',
    entityId: item._id,
    details: `${approvalStatus === 'approved' ? 'Approved' : 'Rejected'} report "${item.title}"`,
    req,
  });

  res.status(200).json({
    success: true,
    message: `Report ${approvalStatus} successfully.`,
    item,
  });
});

/**
 * Removes an inappropriate or spam listing as administrator and notifies the reporter.
 */
export const adminRemoveItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  const reason = req.body?.reason?.trim() || 'Removed during campus moderation review.';

  for (const img of item.images) {
    deleteUploadedFile(img);
  }
  const relatedClaims = await Claim.find({ item: item._id });
  for (const claim of relatedClaims) {
    if (claim.proofImage) deleteUploadedFile(claim.proofImage);
  }

  await Promise.all([
    Bookmark.deleteMany({ item: item._id }),
    Claim.deleteMany({ item: item._id }),
    ListingFlag.deleteMany({ item: item._id }),
    createNotification({
      recipient: item.reportedBy,
      type: 'report_rejected',
      title: 'Listing Removed by Moderator',
      message: `Your listing "${item.title}" was removed by Campus Admin. Reason: ${reason}`,
    }),
    item.deleteOne(),
  ]);

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'ITEM_REMOVED_BY_ADMIN',
    entityType: 'Item',
    entityId: item._id,
    details: `Removed listing "${item.title}". Reason: ${reason}`,
    req,
  });

  res.status(200).json({
    success: true,
    message: 'Listing removed and student notified.',
  });
});

/**
 * Returns full ownership claims including private verification evidence for admin review.
 */
export const getAdminClaims = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const claims = await Claim.find(filter)
    .sort({ createdAt: -1 })
    .populate({
      path: 'item',
      select: 'title type category colour brand location images status handoverLocation verificationHint reportedBy',
      populate: { path: 'reportedBy', select: 'name email studentId' },
    })
    .populate('claimant', 'name email studentId department phone')
    .populate('reviewedBy', 'name email')
    .lean();

  res.status(200).json({ success: true, claims });
});

/**
 * Approves or rejects a student's ownership claim. Approving closes the item as
 * returned, rejects competing pending claims, and notifies both students.
 */
export const reviewClaim = asyncHandler(async (req, res) => {
  const { status, adminNotes = '' } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    throw new AppError('Claim review status must be approved or rejected.', 400);
  }

  const claim = await Claim.findById(req.params.id).populate('item');
  if (!claim) {
    throw new AppError('Ownership claim not found.', 404);
  }

  if (claim.status === 'withdrawn') {
    throw new AppError('Cannot review a claim already withdrawn by the student.', 400);
  }

  claim.status = status;
  claim.adminNotes = adminNotes.trim();
  claim.reviewedBy = req.user._id;
  claim.reviewedAt = new Date();
  if (!claim.receiptNumber) {
    claim.receiptNumber = `FND-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(claim._id).slice(-4).toUpperCase()}`;
  }
  claim.timeline.push({
    status,
    label: status === 'approved' ? 'Verified & Approved' : 'Verification Declined',
    note: adminNotes.trim() || (status === 'approved' ? 'Ownership verified by Campus Admin.' : 'Insufficient verification proof.'),
    actorName: req.user.name,
    timestamp: new Date(),
  });
  await claim.save();

  if (claim.item) {
    if (status === 'approved') {
      await Item.findByIdAndUpdate(claim.item._id, {
        status: 'returned',
        returnedAt: new Date(),
        returnedTo: claim.claimant,
      });

      // Automatically close any competing pending claims on the same resolved item.
      await Claim.updateMany(
        {
          item: claim.item._id,
          _id: { $ne: claim._id },
          status: 'pending',
        },
        {
          status: 'rejected',
          adminNotes: 'Item was verified and returned to another confirmed owner.',
          reviewedBy: req.user._id,
          reviewedAt: new Date(),
        }
      );

      await Promise.all([
        createNotification({
          recipient: claim.claimant,
          type: 'claim_approved',
          title: 'Ownership Claim Approved!',
          message: `Your claim for "${claim.item.title}" has been verified. Pickup: ${claim.item.handoverLocation}.`,
          relatedItem: claim.item._id,
          relatedClaim: claim._id,
        }),
        createNotification({
          recipient: claim.item.reportedBy,
          type: 'item_returned',
          title: 'Item Verified & Resolved',
          message: `Claim verification completed for "${claim.item.title}". Case marked as returned.`,
          relatedItem: claim.item._id,
          relatedClaim: claim._id,
        }),
      ]);
    } else {
      // Revert item to active if no other pending claims remain.
      const remainingPending = await Claim.countDocuments({
        item: claim.item._id,
        status: 'pending',
      });
      if (remainingPending === 0) {
        await Item.findOneAndUpdate(
          { _id: claim.item._id, status: 'claimed' },
          { status: 'active' }
        );
      }

      await createNotification({
        recipient: claim.claimant,
        type: 'claim_rejected',
        title: 'Ownership Claim Declined',
        message: `Your claim for "${claim.item.title}" could not be verified. ${adminNotes.trim() || ''}`,
        relatedItem: claim.item._id,
        relatedClaim: claim._id,
      });
    }
  }

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: status === 'approved' ? 'CLAIM_APPROVED' : 'CLAIM_REJECTED',
    entityType: 'Claim',
    entityId: claim._id,
    details: `${status === 'approved' ? 'Approved' : 'Rejected'} claim on "${claim.item?.title || 'Item'}"`,
    req,
  });

  res.status(200).json({
    success: true,
    message: `Ownership claim ${status}.`,
    claim,
  });
});

/**
 * Lists registered students with per-student report and claim counts for Admin management.
 */
export const getStudents = asyncHandler(async (req, res) => {
  const { q, status } = req.query;
  const filter = { role: 'student' };

  if (status === 'active') filter.isActive = true;
  if (status === 'suspended') filter.isActive = false;

  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { studentId: regex },
      { department: regex },
    ];
  }

  const students = await User.find(filter).sort({ createdAt: -1 }).lean();
  const studentIds = students.map((s) => s._id);

  const [itemAgg, claimAgg] = await Promise.all([
    Item.aggregate([
      { $match: { reportedBy: { $in: studentIds } } },
      { $group: { _id: '$reportedBy', count: { $sum: 1 } } },
    ]),
    Claim.aggregate([
      { $match: { claimant: { $in: studentIds } } },
      { $group: { _id: '$claimant', count: { $sum: 1 } } },
    ]),
  ]);

  const itemCountMap = new Map(itemAgg.map((x) => [String(x._id), x.count]));
  const claimCountMap = new Map(claimAgg.map((x) => [String(x._id), x.count]));

  const enriched = students.map((student) => ({
    ...student,
    reportsCount: itemCountMap.get(String(student._id)) || 0,
    claimsCount: claimCountMap.get(String(student._id)) || 0,
  }));

  res.status(200).json({ success: true, users: enriched });
});

/**
 * Activates or suspends a student account cleanly without altering administrators.
 */
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    throw new AppError('User account not found.', 404);
  }

  if (targetUser.role === 'admin') {
    throw new AppError('Administrator accounts cannot be suspended from this panel.', 400);
  }

  targetUser.isActive = !targetUser.isActive;
  await targetUser.save({ validateBeforeSave: false });

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'USER_STATUS_CHANGED',
    entityType: 'User',
    entityId: targetUser._id,
    details: `${targetUser.isActive ? 'Reactivated' : 'Suspended'} student ${targetUser.name} (${targetUser.studentId})`,
    req,
  });

  res.status(200).json({
    success: true,
    message: `Student account ${targetUser.isActive ? 'activated' : 'suspended'}.`,
    user: targetUser,
  });
});

/**
 * Returns paginated, filterable audit logs from ActivityLogs collection.
 */
export const getActivityLogs = asyncHandler(async (req, res) => {
  const { action, entityType, q, page = 1, limit = 25 } = req.query;
  const filter = {};

  if (action && action !== 'all') filter.action = action.toUpperCase();
  if (entityType && entityType !== 'all') filter.entityType = entityType;
  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ actorName: regex }, { details: regex }, { action: regex }];
  }

  const { page: pageNum, limit: pageSize, skip } = parsePagination(req.query, 25, 100);

  const [logs, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),
    ActivityLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    logs,
    pagination: buildPaginationMeta(total, pageNum, pageSize),
  });
});

/**
 * Exports live database records (items, claims, or activity logs) as a CSV file.
 */
export const exportCsv = asyncHandler(async (req, res) => {
  const { type = 'items' } = req.query;
  let headers = [];
  let rows = [];

  if (type === 'claims') {
    headers = ['Claim ID', 'Item Title', 'Item Type', 'Claimant', 'Student ID', 'Status', 'Submitted At', 'Admin Notes'];
    const claims = await Claim.find()
      .sort({ createdAt: -1 })
      .populate('item', 'title type')
      .populate('claimant', 'name studentId')
      .lean();
    rows = claims.map((c) => [
      c._id,
      c.item?.title || 'Deleted Item',
      c.item?.type || '',
      c.claimant?.name || '',
      c.claimant?.studentId || '',
      c.status,
      c.createdAt?.toISOString(),
      c.adminNotes || '',
    ]);
  } else if (type === 'logs') {
    headers = ['Timestamp', 'Actor', 'Role', 'Action', 'Entity Type', 'Details'];
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(500).lean();
    rows = logs.map((l) => [
      l.createdAt?.toISOString(),
      l.actorName,
      l.actorRole,
      l.action,
      l.entityType,
      l.details,
    ]);
  } else {
    headers = [
      'Item ID',
      'Title',
      'Type',
      'Category',
      'Colour',
      'Brand',
      'Location',
      'Approval Status',
      'Case Status',
      'Reporter',
      'Student ID',
      'Date Lost/Found',
      'Created At',
    ];
    const items = await Item.find()
      .sort({ createdAt: -1 })
      .populate('reportedBy', 'name studentId')
      .lean();
    rows = items.map((i) => [
      i._id,
      i.title,
      i.type,
      i.category,
      i.colour,
      i.brand,
      i.location,
      i.approvalStatus,
      i.status,
      i.reportedBy?.name || '',
      i.reportedBy?.studentId || '',
      i.dateLostOrFound?.toISOString()?.slice(0, 10),
      i.createdAt?.toISOString(),
    ]);
  }

  const csvContent = [
    headers.map(toCsvCell).join(','),
    ...rows.map((row) => row.map(toCsvCell).join(',')),
  ].join('\r\n');

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'CSV_EXPORTED',
    entityType: 'System',
    details: `Exported ${type} dataset (${rows.length} rows) as CSV`,
    req,
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="findit-${type}-export.csv"`);
  res.status(200).send(csvContent);
});

/**
 * Lists all submitted user feedback and bug/feature inquiries for Admin triage.
 */
export const getAdminFeedback = asyncHandler(async (req, res) => {
  const { status, type } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (type && type !== 'all') filter.type = type;

  const feedback = await Feedback.find(filter)
    .sort({ createdAt: -1 })
    .populate('user', 'name studentId email')
    .populate('reviewedBy', 'name')
    .lean();

  res.status(200).json({ success: true, feedback });
});

/**
 * Updates feedback status and saves an administrator response (notifying student if registered).
 */
export const reviewFeedback = asyncHandler(async (req, res) => {
  const { status = 'reviewed', adminReply = '' } = req.body;
  if (!['new', 'reviewed', 'resolved'].includes(status)) {
    throw new AppError('Invalid feedback status.', 400);
  }

  const entry = await Feedback.findById(req.params.id);
  if (!entry) {
    throw new AppError('Feedback entry not found.', 404);
  }

  entry.status = status;
  entry.adminReply = adminReply.trim();
  entry.reviewedBy = req.user._id;
  entry.reviewedAt = new Date();
  await entry.save();

  if (entry.user) {
    await createNotification({
      recipient: entry.user,
      type: 'feedback_reply',
      title: `Update on Your Feedback: ${entry.subject}`,
      message: adminReply.trim() || `Your feedback status was updated to ${status}.`,
    });
  }

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'FEEDBACK_REVIEWED',
    entityType: 'System',
    details: `Marked feedback "${entry.subject}" as ${status}`,
    req,
  });

  res.status(200).json({
    success: true,
    message: `Feedback updated to ${status}.`,
    feedback: entry,
  });
});

/**
 * Lists flagged/inappropriate listing reports for moderation review.
 */
export const getAdminFlags = asyncHandler(async (req, res) => {
  const { status = 'open' } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const flags = await ListingFlag.find(filter)
    .sort({ createdAt: -1 })
    .populate('item', 'title type category location images status approvalStatus flagsCount reportedBy')
    .populate('reportedBy', 'name studentId email')
    .lean();

  res.status(200).json({ success: true, flags });
});

/**
 * Resolves a listing flag by either dismissing it or removing the offending item.
 */
export const resolveListingFlag = asyncHandler(async (req, res) => {
  const { action, adminNotes = '' } = req.body;
  if (!['dismiss', 'remove_item'].includes(action)) {
    throw new AppError('Flag action must be dismiss or remove_item.', 400);
  }

  const flag = await ListingFlag.findById(req.params.id).populate('item');
  if (!flag) {
    throw new AppError('Flag record not found.', 404);
  }

  if (action === 'remove_item' && flag.item) {
    const item = await Item.findById(flag.item._id);
    if (item) {
      for (const img of item.images) deleteUploadedFile(img);
      await Promise.all([
        Bookmark.deleteMany({ item: item._id }),
        Claim.deleteMany({ item: item._id }),
        createNotification({
          recipient: item.reportedBy,
          type: 'listing_flagged',
          title: 'Listing Removed After Moderation',
          message: `Your listing "${item.title}" was removed after community flag review. ${adminNotes.trim()}`,
        }),
        item.deleteOne(),
      ]);
    }
    await ListingFlag.updateMany(
      { item: flag.item._id },
      {
        status: 'action_taken',
        adminNotes: adminNotes.trim() || 'Item removed during flag moderation.',
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      }
    );
  } else {
    flag.status = 'dismissed';
    flag.adminNotes = adminNotes.trim() || 'Reviewed and cleared by moderator.';
    flag.reviewedBy = req.user._id;
    flag.reviewedAt = new Date();
    await flag.save();

    if (flag.item) {
      const openCount = await ListingFlag.countDocuments({
        item: flag.item._id,
        status: 'open',
      });
      await Item.findByIdAndUpdate(flag.item._id, {
        flagsCount: openCount,
        isFlagged: openCount > 0,
      });
    }
  }

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: action === 'remove_item' ? 'FLAG_ITEM_REMOVED' : 'FLAG_DISMISSED',
    entityType: 'Item',
    entityId: flag.item?._id || null,
    details: `${action === 'remove_item' ? 'Removed flagged listing' : 'Dismissed flag'} (${flag.reason})`,
    req,
  });

  res.status(200).json({
    success: true,
    message:
      action === 'remove_item'
        ? 'Flagged listing removed and flags resolved.'
        : 'Listing flag dismissed cleanly.',
  });
});

/**
 * Audits local upload directories for orphaned unreferenced files without modifying disk.
 */
export const auditOrphanedUploads = asyncHandler(async (_req, res) => {
  const report = await scanOrphanedUploads({ dryRun: true, minAgeMinutes: 0 });
  res.status(200).json({ success: true, report });
});

/**
 * Removes orphaned local upload files unreferenced in MongoDB and logs audit entry.
 */
export const cleanupOrphanedUploads = asyncHandler(async (req, res) => {
  const report = await scanOrphanedUploads({ dryRun: false, minAgeMinutes: 0 });
  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'UPLOADS_CLEANED',
    entityType: 'System',
    details: `Cleaned ${report.deletedCount} orphaned uploaded file(s) (${report.reclaimableBytes} bytes)`,
    req,
  });
  res.status(200).json({
    success: true,
    message: `Removed ${report.deletedCount} orphaned file(s).`,
    report,
  });
});
