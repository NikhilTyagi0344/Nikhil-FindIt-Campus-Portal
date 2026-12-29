import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { deleteUploadedFile } from '../middleware/uploadMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findSmartMatches } from '../utils/smartMatcher.js';
import { logActivity } from '../utils/activityLogger.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

/**
 * Aggregates personal overview counters, recent reports, unread alerts, and
 * top Smart Match recommendations for the Student Dashboard.
 */
export const getStudentDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    myItems,
    myClaimsCount,
    approvedClaimsCount,
    bookmarksCount,
    recentNotifications,
    unreadNotifications,
  ] = await Promise.all([
    Item.find({ reportedBy: userId }).sort({ createdAt: -1 }).lean(),
    Claim.countDocuments({ claimant: userId, status: { $ne: 'withdrawn' } }),
    Claim.countDocuments({ claimant: userId, status: 'approved' }),
    Bookmark.countDocuments({ user: userId }),
    Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(5).lean(),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  const activeItems = myItems.filter((item) => item.status !== 'returned' && item.approvalStatus !== 'rejected');
  let recommendedMatches = [];

  if (activeItems.length > 0) {
    const approvedOppositePool = await Item.find({
      approvalStatus: 'approved',
      status: { $ne: 'returned' },
      reportedBy: { $ne: userId },
    })
      .select('title type category colour brand location dateLostOrFound description images status createdAt')
      .lean();

    const seenPairs = new Set();
    for (const ownItem of activeItems.slice(0, 4)) {
      const matches = findSmartMatches(ownItem, approvedOppositePool, 2);
      for (const match of matches) {
        const pairKey = `${ownItem._id}-${match.item._id}`;
        if (!seenPairs.has(pairKey)) {
          seenPairs.add(pairKey);
          recommendedMatches.push({
            myItem: {
              _id: ownItem._id,
              title: ownItem.title,
              type: ownItem.type,
            },
            matchedItem: match.item,
            score: match.score,
            confidenceLabel: match.confidenceLabel,
            breakdown: match.breakdown,
          });
        }
      }
    }
    recommendedMatches = recommendedMatches.sort((a, b) => b.score - a.score).slice(0, 5);
  }

  const summary = {
    totalReports: myItems.length,
    pendingReports: myItems.filter((i) => i.approvalStatus === 'pending').length,
    approvedReports: myItems.filter((i) => i.approvalStatus === 'approved').length,
    returnedItems: myItems.filter((i) => i.status === 'returned').length,
    myClaimsCount,
    approvedClaimsCount,
    bookmarksCount,
    unreadNotifications,
  };

  res.status(200).json({
    success: true,
    summary,
    recentReports: myItems.slice(0, 5),
    recommendedMatches,
    recentNotifications,
  });
});

/**
 * Updates profile attributes and persisted appearance/notification preferences.
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, department, phone, bio, preferences } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name.trim();
  if (department !== undefined) user.department = department.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (bio !== undefined) user.bio = bio.trim();

  if (preferences && typeof preferences === 'object') {
    if (['light', 'dark', 'system'].includes(preferences.theme)) {
      user.preferences.theme = preferences.theme;
    }
    if (typeof preferences.matchAlerts === 'boolean') {
      user.preferences.matchAlerts = preferences.matchAlerts;
    }
    if (typeof preferences.claimAlerts === 'boolean') {
      user.preferences.claimAlerts = preferences.claimAlerts;
    }
    if (typeof preferences.statusUpdates === 'boolean') {
      user.preferences.statusUpdates = preferences.statusUpdates;
    }
  }

  await user.save();

  await logActivity({
    actor: user._id,
    actorName: user.name,
    actorRole: user.role,
    action: 'PROFILE_UPDATED',
    entityType: 'User',
    entityId: user._id,
    details: 'Updated profile details and preferences',
    req,
  });

  res.status(200).json({
    success: true,
    message: 'Profile & preferences saved.',
    user,
  });
});

/**
 * Uploads or replaces the authenticated user's local profile avatar picture.
 */
export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please choose an image file (JPG, PNG, or WEBP).', 400);
  }

  const user = await User.findById(req.user._id);
  if (user.avatarImage) {
    deleteUploadedFile(user.avatarImage);
  }

  user.avatarImage = `/uploads/avatars/${req.file.filename}`;
  await user.save();

  await logActivity({
    actor: user._id,
    actorName: user.name,
    actorRole: user.role,
    action: 'AVATAR_UPDATED',
    entityType: 'User',
    entityId: user._id,
    details: 'Updated profile picture',
    req,
  });

  res.status(200).json({
    success: true,
    message: 'Profile picture updated.',
    user,
  });
});

/**
 * Removes the authenticated user's uploaded profile picture and restores initials badge.
 */
export const removeAvatar = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user.avatarImage) {
    deleteUploadedFile(user.avatarImage);
    user.avatarImage = '';
    await user.save();
  }

  res.status(200).json({
    success: true,
    message: 'Profile picture removed.',
    user,
  });
});

/**
 * Returns the authenticated student's personal chronological activity history.
 */
export const getMyActivityHistory = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 15, 50);
  const filter = { actor: req.user._id };

  const [logs, total] = await Promise.all([
    ActivityLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ActivityLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    logs,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

/**
 * Returns persisted search history and saved search filter presets for the logged-in student.
 */
export const getSearchPreferences = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('searchHistory savedSearches')
    .lean();
  res.status(200).json({
    success: true,
    searchHistory: user?.searchHistory || [],
    savedSearches: user?.savedSearches || [],
  });
});

/**
 * Appends a keyword to the student's recent search history (unique, capped at 10).
 */
export const recordSearchHistory = asyncHandler(async (req, res) => {
  const term = String(req.body.query || '').trim();
  if (term.length < 2) {
    return res.status(200).json({ success: true, searchHistory: req.user.searchHistory || [] });
  }

  const user = await User.findById(req.user._id);
  const filtered = (user.searchHistory || []).filter(
    (entry) => entry.toLowerCase() !== term.toLowerCase()
  );
  user.searchHistory = [term, ...filtered].slice(0, 10);
  await user.save({ validateBeforeSave: false });

  return res.status(200).json({ success: true, searchHistory: user.searchHistory });
});

/**
 * Clears the authenticated user's persisted search history.
 */
export const clearSearchHistory = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { searchHistory: [] });
  res.status(200).json({ success: true, searchHistory: [] });
});

/**
 * Saves a named filter combination to the student's saved search presets (max 10).
 */
export const saveSearchPreference = asyncHandler(async (req, res) => {
  const { name, filters = {} } = req.body;
  const user = await User.findById(req.user._id);

  const normalizedEntry = {
    name: name.trim(),
    filters: {
      q: String(filters.q || '').trim(),
      type: filters.type || 'all',
      category: filters.category || 'all',
      location: filters.location || 'all',
      status: filters.status || 'all',
    },
    createdAt: new Date(),
  };

  user.savedSearches = [normalizedEntry, ...(user.savedSearches || [])].slice(0, 10);
  await user.save({ validateBeforeSave: false });

  res.status(201).json({
    success: true,
    message: 'Search preference saved.',
    savedSearches: user.savedSearches,
  });
});

/**
 * Deletes a saved search preset by its subdocument ID.
 */
export const deleteSavedSearch = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.savedSearches = (user.savedSearches || []).filter(
    (entry) => String(entry._id) !== String(req.params.searchId)
  );
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Saved search removed.',
    savedSearches: user.savedSearches,
  });
});
