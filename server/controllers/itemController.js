import Item from '../models/Item.js';
import User from '../models/User.js';
import Claim from '../models/Claim.js';
import Bookmark from '../models/Bookmark.js';
import ListingFlag from '../models/ListingFlag.js';
import { ITEM_CATEGORIES, ITEM_EXPIRY_DAYS, CAMPUS_LOCATIONS } from '../config/constants.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { deleteUploadedFile } from '../middleware/uploadMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findDuplicateCandidates, findSmartMatches } from '../utils/smartMatcher.js';
import { logActivity } from '../utils/activityLogger.js';
import { createBulkNotifications, createNotification } from '../utils/notificationService.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Lists approved (or user-owned when querying mine) lost and found items with
 * keyword search, category/location/colour/date filters, sorting, and pagination.
 */
export const getItems = asyncHandler(async (req, res) => {
  const {
    type,
    category,
    location,
    colour,
    status,
    q,
    dateFrom,
    dateTo,
    sort = 'newest',
    includeExpired = 'false',
  } = req.query;

  const filter = {
    approvalStatus: 'approved',
  };

  if (includeExpired !== 'true') {
    filter.$and = [
      {
        $or: [
          { status: 'returned' },
          { expiresAt: { $gt: new Date() } },
          { expiresAt: { $exists: false } },
        ],
      },
    ];
  }

  if (type && ['lost', 'found'].includes(type)) filter.type = type;
  if (category && category !== 'all') filter.category = category;
  if (location && location !== 'all') filter.location = location;
  if (colour && colour !== 'all') filter.colour = new RegExp(`^${escapeRegex(colour)}$`, 'i');
  if (status && ['active', 'claimed', 'returned'].includes(status)) filter.status = status;

  if (dateFrom || dateTo) {
    filter.dateLostOrFound = {};
    if (dateFrom) filter.dateLostOrFound.$gte = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      filter.dateLostOrFound.$lte = end;
    }
  }

  if (q && q.trim()) {
    const safeRegex = new RegExp(escapeRegex(q.trim()), 'i');
    const keywordQuery = {
      $or: [
        { title: safeRegex },
        { description: safeRegex },
        { brand: safeRegex },
        { colour: safeRegex },
        { location: safeRegex },
        { category: safeRegex },
      ],
    };
    if (filter.$and) {
      filter.$and.push(keywordQuery);
    } else {
      filter.$or = keywordQuery.$or;
    }
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    dateDesc: { dateLostOrFound: -1 },
    mostViewed: { viewsCount: -1, createdAt: -1 },
    titleAsc: { title: 1 },
  };
  const sortOption = sortMap[sort] || sortMap.newest;

  const { page: pageNum, limit: pageSize, skip } = parsePagination(req.query, 12, 50);

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(pageSize)
      .populate('reportedBy', 'name department avatarColor avatarImage studentId')
      .lean(),
    Item.countDocuments(filter),
  ]);

  let bookmarkedIds = new Set();
  if (req.user && items.length) {
    const bookmarks = await Bookmark.find({
      user: req.user._id,
      item: { $in: items.map((item) => item._id) },
    }).select('item');
    bookmarkedIds = new Set(bookmarks.map((b) => String(b.item)));
  }

  const enrichedItems = items.map((item) => ({
    ...item,
    isBookmarked: bookmarkedIds.has(String(item._id)),
  }));

  res.status(200).json({
    success: true,
    items: enrichedItems,
    pagination: buildPaginationMeta(total, pageNum, pageSize),
  });
});

/**
 * Returns real-time database metrics for the Homepage hero and category counters.
 */
export const getPublicStats = asyncHandler(async (_req, res) => {
  const [
    totalApproved,
    activeLost,
    activeFound,
    returnedCount,
    registeredStudents,
    categoryAggregation,
  ] = await Promise.all([
    Item.countDocuments({ approvalStatus: 'approved' }),
    Item.countDocuments({ approvalStatus: 'approved', type: 'lost', status: { $ne: 'returned' } }),
    Item.countDocuments({ approvalStatus: 'approved', type: 'found', status: { $ne: 'returned' } }),
    Item.countDocuments({ status: 'returned' }),
    User.countDocuments({ role: 'student', isActive: true }),
    Item.aggregate([
      { $match: { approvalStatus: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const recoveryRate =
    totalApproved > 0 ? Math.round((returnedCount / totalApproved) * 100) : 0;

  const categoryCounts = categoryAggregation.reduce((acc, entry) => {
    acc[entry._id] = entry.count;
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    stats: {
      totalReports: totalApproved,
      activeLost,
      activeFound,
      returnedCount,
      recoveryRate,
      registeredStudents,
      categoryCounts,
    },
  });
});

/**
 * Returns all items reported by the currently authenticated user, along with claim counts.
 */
export const getMyItems = asyncHandler(async (req, res) => {
  const { status, approvalStatus, type } = req.query;
  const filter = { reportedBy: req.user._id };

  if (type && ['lost', 'found'].includes(type)) filter.type = type;
  if (status && ['active', 'claimed', 'returned'].includes(status)) filter.status = status;
  if (approvalStatus && ['pending', 'approved', 'rejected'].includes(approvalStatus)) {
    filter.approvalStatus = approvalStatus;
  }

  const items = await Item.find(filter).sort({ createdAt: -1 }).lean();

  const claimCountsAgg = await Claim.aggregate([
    { $match: { item: { $in: items.map((i) => i._id) } } },
    { $group: { _id: '$item', count: { $sum: 1 } } },
  ]);
  const claimCountMap = new Map(claimCountsAgg.map((c) => [String(c._id), c.count]));

  const enriched = items.map((item) => ({
    ...item,
    claimsCount: claimCountMap.get(String(item._id)) || 0,
  }));

  res.status(200).json({ success: true, items: enriched });
});

/**
 * Retrieves full item details alongside Smart Match recommendations, bookmark status,
 * and the current student's own claim status (if submitted).
 */
export const getItemById = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id)
    .populate('reportedBy', 'name department avatarColor studentId')
    .populate('returnedTo', 'name studentId');

  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  const isOwner = req.user && String(item.reportedBy?._id) === String(req.user._id);
  const isAdmin = req.user && req.user.role === 'admin';

  // Pending or rejected reports are kept private to their reporter and campus admins.
  if (item.approvalStatus !== 'approved' && !isOwner && !isAdmin) {
    throw new AppError('This report is pending verification and not publicly visible yet.', 403);
  }

  item.viewsCount += 1;
  await item.save({ validateBeforeSave: false });

  const oppositeType = item.type === 'lost' ? 'found' : 'lost';
  const candidateItems = await Item.find({
    type: oppositeType,
    approvalStatus: 'approved',
    status: { $ne: 'returned' },
  })
    .select('title type category colour brand location dateLostOrFound description images status approvalStatus createdAt')
    .lean();

  const smartMatches = findSmartMatches(item.toObject(), candidateItems, 6);

  let isBookmarked = false;
  let myClaim = null;
  if (req.user) {
    const [bookmark, claim] = await Promise.all([
      Bookmark.findOne({ user: req.user._id, item: item._id }).lean(),
      Claim.findOne({
        item: item._id,
        claimant: req.user._id,
        status: { $ne: 'withdrawn' },
      }).lean(),
    ]);
    isBookmarked = Boolean(bookmark);
    myClaim = claim;
  }

  const totalClaimsCount = await Claim.countDocuments({
    item: item._id,
    status: { $ne: 'withdrawn' },
  });

  res.status(200).json({
    success: true,
    item,
    smartMatches,
    isBookmarked,
    myClaim,
    totalClaimsCount,
  });
});

/**
 * Creates a new Lost or Found report with optional uploaded photos and immediately
 * runs Smart Matching to surface potential campus matches.
 */
export const createItem = asyncHandler(async (req, res) => {
  const {
    title,
    type,
    category,
    colour,
    brand,
    location,
    dateLostOrFound,
    description,
    handoverLocation,
    verificationHint,
  } = req.body;

  const uploadedImages = (req.files || []).map((file) => `/uploads/items/${file.filename}`);

  // Admin-created records are auto-approved; student reports enter the admin verification queue.
  const initialApproval = req.user.role === 'admin' ? 'approved' : 'pending';

  const item = await Item.create({
    title: title.trim(),
    type,
    category,
    colour: colour.trim(),
    brand: brand?.trim() || 'Generic / Unbranded',
    location,
    dateLostOrFound,
    description: description.trim(),
    handoverLocation: handoverLocation?.trim() || 'Campus Security Desk (Main Gate)',
    verificationHint: verificationHint?.trim() || '',
    images: uploadedImages,
    approvalStatus: initialApproval,
    reportedBy: req.user._id,
    approvedBy: initialApproval === 'approved' ? req.user._id : null,
  });

  const oppositeType = type === 'lost' ? 'found' : 'lost';
  const oppositeCandidates = await Item.find({
    type: oppositeType,
    approvalStatus: 'approved',
    status: { $ne: 'returned' },
  }).lean();

  const smartMatches = findSmartMatches(item.toObject(), oppositeCandidates, 5);

  // Notify owners of high-confidence (>= 60%) matches when this report is already approved.
  if (initialApproval === 'approved' && smartMatches.length > 0) {
    const highConfidence = smartMatches.filter((m) => m.score >= 60);
    if (highConfidence.length > 0) {
      await createBulkNotifications(
        highConfidence
          .filter((m) => String(m.item.reportedBy) !== String(req.user._id))
          .map((m) => ({
            recipient: m.item.reportedBy,
            type: 'match_found',
            title: `${m.score}% Smart Match Found`,
            message: `A newly posted ${type} item "${item.title}" matches your ${m.item.type} report "${m.item.title}".`,
            relatedItem: item._id,
          }))
      );
    }
  }

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'ITEM_CREATED',
    entityType: 'Item',
    entityId: item._id,
    details: `Reported ${type} item "${item.title}" at ${item.location}`,
    req,
  });

  res.status(201).json({
    success: true,
    message:
      initialApproval === 'approved'
        ? 'Item published to the campus portal.'
        : 'Report submitted and queued for quick admin verification.',
    item,
    smartMatches,
  });
});

/**
 * Updates an existing report owned by the current student (or any report by an admin).
 * Cleans up removed photos from local storage safely.
 */
export const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  const isOwner = String(item.reportedBy) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to edit this report.', 403);
  }

  if (item.status === 'returned' && !isAdmin) {
    throw new AppError('Returned items can no longer be edited by students.', 400);
  }

  const {
    title,
    type,
    category,
    colour,
    brand,
    location,
    dateLostOrFound,
    description,
    handoverLocation,
    verificationHint,
    retainedImages,
  } = req.body;

  // Retain selected existing images and delete deselected uploaded files cleanly.
  let keptImages = item.images;
  if (retainedImages !== undefined) {
    const parsedRetained = Array.isArray(retainedImages)
      ? retainedImages
      : typeof retainedImages === 'string' && retainedImages
        ? JSON.parse(retainedImages)
        : [];
    const retainedSet = new Set(parsedRetained);
    for (const oldImg of item.images) {
      if (!retainedSet.has(oldImg)) {
        deleteUploadedFile(oldImg);
      }
    }
    keptImages = item.images.filter((img) => retainedSet.has(img));
  }

  const newImages = (req.files || []).map((file) => `/uploads/items/${file.filename}`);
  item.images = [...keptImages, ...newImages].slice(0, 4);

  if (title) item.title = title.trim();
  if (type) item.type = type;
  if (category) item.category = category;
  if (colour) item.colour = colour.trim();
  if (brand !== undefined) item.brand = brand.trim() || 'Generic / Unbranded';
  if (location) item.location = location;
  if (dateLostOrFound) item.dateLostOrFound = dateLostOrFound;
  if (description) item.description = description.trim();
  if (handoverLocation !== undefined) {
    item.handoverLocation = handoverLocation.trim() || 'Campus Security Desk (Main Gate)';
  }
  if (verificationHint !== undefined) item.verificationHint = verificationHint.trim();

  // Re-queue rejected reports for admin approval after student edits.
  if (isOwner && !isAdmin && item.approvalStatus === 'rejected') {
    item.approvalStatus = 'pending';
    item.rejectionReason = '';
  }

  await item.save();

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'ITEM_UPDATED',
    entityType: 'Item',
    entityId: item._id,
    details: `Updated report "${item.title}"`,
    req,
  });

  res.status(200).json({
    success: true,
    message: 'Report updated successfully.',
    item,
  });
});

/**
 * Marks an item as safely returned to its owner and notifies stakeholders.
 */
export const markItemReturned = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  const isOwner = String(item.reportedBy) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to mark this item as returned.', 403);
  }

  item.status = 'returned';
  item.returnedAt = new Date();
  await item.save();

  if (String(item.reportedBy) !== String(req.user._id)) {
    await createNotification({
      recipient: item.reportedBy,
      type: 'item_returned',
      title: 'Item Marked as Returned',
      message: `Your report "${item.title}" has been closed as returned.`,
      relatedItem: item._id,
    });
  }

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'ITEM_RETURNED',
    entityType: 'Item',
    entityId: item._id,
    details: `Marked "${item.title}" as safely returned`,
    req,
  });

  res.status(200).json({
    success: true,
    message: 'Item marked as returned!',
    item,
  });
});

/**
 * Permanently removes a report (owner or admin) along with uploaded images,
 * bookmarks, and pending claims tied to that report.
 */
export const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  const isOwner = String(item.reportedBy) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to delete this report.', 403);
  }

  for (const imgPath of item.images) {
    deleteUploadedFile(imgPath);
  }

  const claims = await Claim.find({ item: item._id });
  for (const claim of claims) {
    if (claim.proofImage) deleteUploadedFile(claim.proofImage);
  }

  await Promise.all([
    Bookmark.deleteMany({ item: item._id }),
    Claim.deleteMany({ item: item._id }),
    ListingFlag.deleteMany({ item: item._id }),
    item.deleteOne(),
  ]);

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'ITEM_DELETED',
    entityType: 'Item',
    entityId: item._id,
    details: `Deleted report "${item.title}"`,
    req,
  });

  res.status(200).json({
    success: true,
    message: 'Report deleted permanently.',
  });
});

/**
 * Returns live keyword autocomplete suggestions across approved campus items,
 * brands, categories, and campus zones.
 */
export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const raw = String(req.query.q || '').trim();
  if (raw.length < 2) {
    return res.status(200).json({ success: true, suggestions: [] });
  }

  const safeRegex = new RegExp(escapeRegex(raw), 'i');
  const matchingItems = await Item.find({
    approvalStatus: 'approved',
    $or: [{ title: safeRegex }, { brand: safeRegex }, { colour: safeRegex }],
  })
    .select('title type category brand location')
    .sort({ viewsCount: -1, createdAt: -1 })
    .limit(6)
    .lean();

  const suggestions = [];
  const seen = new Set();

  for (const item of matchingItems) {
    const key = `item:${item.title.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      suggestions.push({
        label: item.title,
        kind: 'item',
        meta: `${item.type.toUpperCase()} • ${item.location}`,
        itemId: item._id,
      });
    }
  }

  for (const category of ITEM_CATEGORIES) {
    if (safeRegex.test(category) && !seen.has(`cat:${category}`)) {
      seen.add(`cat:${category}`);
      suggestions.push({ label: category, kind: 'category', meta: 'Category Filter' });
    }
  }

  for (const loc of CAMPUS_LOCATIONS) {
    if (safeRegex.test(loc) && !seen.has(`loc:${loc}`)) {
      seen.add(`loc:${loc}`);
      suggestions.push({ label: loc, kind: 'location', meta: 'Campus Location' });
    }
  }

  return res.status(200).json({
    success: true,
    suggestions: suggestions.slice(0, 8),
  });
});

/**
 * Checks a draft lost/found report against active same-type listings to warn
 * students about potential duplicate posts before submission.
 */
export const checkDuplicateListings = asyncHandler(async (req, res) => {
  const { title = '', type = 'lost', category = '', colour = '', brand = '', location = '', description = '' } =
    req.body;

  if (String(title).trim().length < 3) {
    return res.status(200).json({ success: true, duplicates: [] });
  }

  const sameTypePool = await Item.find({
    type,
    approvalStatus: { $ne: 'rejected' },
    status: { $ne: 'returned' },
  })
    .select('title type category colour brand location dateLostOrFound description images approvalStatus status')
    .sort({ createdAt: -1 })
    .limit(60)
    .lean();

  const duplicates = findDuplicateCandidates(
    { title, type, category, colour, brand, location, description },
    sameTypePool,
    60,
    3
  );

  return res.status(200).json({ success: true, duplicates });
});

/**
 * Extends an item listing's expiration window by +30 days (owner or admin).
 */
export const renewItemReport = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  const isOwner = String(item.reportedBy) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to renew this report.', 403);
  }

  if (item.status === 'returned') {
    throw new AppError('Returned items do not need renewal.', 400);
  }

  const baseTime = item.expiresAt && item.expiresAt > new Date() ? item.expiresAt.getTime() : Date.now();
  item.expiresAt = new Date(baseTime + ITEM_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
  item.renewalCount += 1;
  item.lastRenewedAt = new Date();
  await item.save();

  await createNotification({
    recipient: item.reportedBy,
    type: 'item_renewed',
    title: 'Listing Expiry Renewed',
    message: `Your report "${item.title}" has been extended for another ${ITEM_EXPIRY_DAYS} days.`,
    relatedItem: item._id,
  });

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'ITEM_RENEWED',
    entityType: 'Item',
    entityId: item._id,
    details: `Renewed listing "${item.title}" (renewal #${item.renewalCount})`,
    req,
  });

  res.status(200).json({
    success: true,
    message: `Report renewed for +${ITEM_EXPIRY_DAYS} days.`,
    item,
  });
});

/**
 * Allows authenticated users to report spam, fake, or inappropriate listings
 * for administrative moderation.
 */
export const flagInappropriateListing = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new AppError('Item report not found.', 404);
  }

  if (String(item.reportedBy) === String(req.user._id)) {
    throw new AppError('Use Edit or Delete to manage your own report.', 400);
  }

  const existingFlag = await ListingFlag.findOne({
    item: item._id,
    reportedBy: req.user._id,
  });
  if (existingFlag) {
    throw new AppError('You have already flagged this listing for review.', 409);
  }

  const flag = await ListingFlag.create({
    item: item._id,
    reportedBy: req.user._id,
    reason: req.body.reason,
    details: req.body.details?.trim() || '',
  });

  item.flagsCount += 1;
  item.isFlagged = true;
  await item.save({ validateBeforeSave: false });

  await logActivity({
    actor: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'LISTING_FLAGGED',
    entityType: 'Item',
    entityId: item._id,
    details: `Flagged listing "${item.title}" for reason: ${req.body.reason}`,
    req,
  });

  res.status(201).json({
    success: true,
    message: 'Listing reported to campus moderators. Thank you for keeping FindIt safe.',
    flag,
  });
});
