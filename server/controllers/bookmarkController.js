import Bookmark from '../models/Bookmark.js';
import Item from '../models/Item.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Returns all bookmarked items saved by the authenticated student.
 */
export const getMyBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'item',
      populate: { path: 'reportedBy', select: 'name department avatarColor' },
    })
    .lean();

  // Filter out orphaned bookmarks whose items were later deleted.
  const validBookmarks = bookmarks.filter((entry) => Boolean(entry.item));

  res.status(200).json({
    success: true,
    bookmarks: validBookmarks.map((entry) => ({
      bookmarkId: entry._id,
      savedAt: entry.createdAt,
      item: {
        ...entry.item,
        isBookmarked: true,
      },
    })),
  });
});

/**
 * Toggles a bookmark on an approved item (adds if absent, removes if present).
 */
export const toggleBookmark = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const item = await Item.findById(itemId).select('_id approvalStatus');

  if (!item) {
    throw new AppError('Item not found.', 404);
  }

  const existing = await Bookmark.findOne({ user: req.user._id, item: itemId });
  if (existing) {
    await existing.deleteOne();
    return res.status(200).json({
      success: true,
      bookmarked: false,
      message: 'Removed from saved items.',
    });
  }

  await Bookmark.create({ user: req.user._id, item: itemId });
  return res.status(201).json({
    success: true,
    bookmarked: true,
    message: 'Item saved to your bookmarks.',
  });
});

/**
 * Removes an item from the student's bookmarks directly.
 */
export const removeBookmark = asyncHandler(async (req, res) => {
  await Bookmark.findOneAndDelete({ user: req.user._id, item: req.params.itemId });
  res.status(200).json({
    success: true,
    bookmarked: false,
    message: 'Removed from saved items.',
  });
});
