import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findSmartMatches } from '../utils/smartMatcher.js';
import { logActivity } from '../utils/activityLogger.js';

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
