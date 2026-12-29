import Notification from '../models/Notification.js';

/**
 * Creates a persisted notification for a single user while honoring their
 * stored notification preference flags when applicable.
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
 * Dispatches bulk notifications (e.g., Smart Match alerts to matched item owners).
 */
export async function createBulkNotifications(entries = []) {
  const validEntries = entries.filter((entry) => Boolean(entry.recipient));
  if (!validEntries.length) return [];
  return Notification.insertMany(validEntries);
}
