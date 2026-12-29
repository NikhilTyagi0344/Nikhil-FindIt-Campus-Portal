import Notification from '../models/Notification.js';
import User from '../models/User.js';

function isPreferenceAllowed(user, type) {
  if (!user || !user.preferences) return true;
  if (type === 'match_found') return user.preferences.matchAlerts !== false;
  if (['claim_submitted', 'claim_approved', 'claim_rejected'].includes(type)) {
    return user.preferences.claimAlerts !== false;
  }
  if (['report_approved', 'report_rejected', 'item_returned', 'item_renewed'].includes(type)) {
    return user.preferences.statusUpdates !== false;
  }
  return true;
}

/**
 * Creates a persisted notification for a single user while honoring their
 * stored notification preference flags (`matchAlerts`, `claimAlerts`, `statusUpdates`).
 */
export async function createNotification({
  recipient,
  type = 'system',
  title,
  message,
  relatedItem = null,
  relatedClaim = null,
}) {
  if (!recipient) return null;

  const user = await User.findById(recipient).select('preferences').lean();
  if (!isPreferenceAllowed(user, type)) {
    return null;
  }

  return Notification.create({
    recipient,
    type,
    title,
    message,
    relatedItem,
    relatedClaim,
  });
}

/**
 * Dispatches bulk notifications (e.g., Smart Match alerts to matched item owners)
 * while respecting each recipient's notification preferences.
 */
export async function createBulkNotifications(entries = []) {
  const validEntries = entries.filter((entry) => Boolean(entry.recipient));
  if (!validEntries.length) return [];

  const recipientIds = [...new Set(validEntries.map((entry) => String(entry.recipient)))];
  const users = await User.find({ _id: { $in: recipientIds } })
    .select('preferences')
    .lean();
  const userMap = new Map(users.map((u) => [String(u._id), u]));

  const allowedEntries = validEntries.filter((entry) =>
    isPreferenceAllowed(userMap.get(String(entry.recipient)), entry.type || 'system')
  );

  if (!allowedEntries.length) return [];
  return Notification.insertMany(allowedEntries);
}
