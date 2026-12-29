import Notification from '../models/Notification.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Lists user notifications ordered newest-first alongside the unread badge count.
 */
export const getMyNotifications = asyncHandler(async (req, res) => {
  const { filter = 'all' } = req.query;
  const query = { recipient: req.user._id };
  if (filter === 'unread') query.isRead = false;

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(60)
      .populate('relatedItem', 'title type images status')
      .lean(),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  res.status(200).json({
    success: true,
    notifications,
    unreadCount,
  });
});

/**
 * Marks a single notification owned by the current user as read.
 */
export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  res.status(200).json({ success: true, notification });
});

/**
 * Marks all unread notifications for the authenticated user as read.
 */
export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});

/**
 * Deletes a single notification from the user's inbox.
 */
export const deleteNotification = asyncHandler(async (req, res) => {
  const deleted = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!deleted) {
    throw new AppError('Notification not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Notification deleted.',
  });
});
