import Feedback from '../models/Feedback.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';

/**
 * Allows students and visitors to submit portal feedback, bug reports,
 * feature suggestions, or successful item recovery testimonials.
 */
export const submitFeedback = asyncHandler(async (req, res) => {
  const { name, email, type = 'general', rating = 5, subject, message } = req.body;

  const feedback = await Feedback.create({
    user: req.user?._id || null,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    type,
    rating: Number(rating) || 5,
    subject: subject.trim(),
    message: message.trim(),
  });

  await logActivity({
    actor: req.user?._id || null,
    actorName: req.user?.name || name.trim(),
    actorRole: req.user?.role || 'guest',
    action: 'FEEDBACK_SUBMITTED',
    entityType: 'System',
    details: `Submitted ${type} feedback: "${subject.trim()}"`,
    req,
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for your feedback! Our campus team will review it shortly.',
    feedback,
  });
});

/**
 * Lists feedback previously submitted by the authenticated user along with admin replies.
 */
export const getMyFeedback = asyncHandler(async (req, res) => {
  const entries = await Feedback.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({ success: true, feedback: entries });
});

/**
 * Returns recent high-rated recovery stories for public display.
 */
export const getPublicStories = asyncHandler(async (_req, res) => {
  const stories = await Feedback.find({
    type: 'recovery_story',
    rating: { $gte: 4 },
    status: { $in: ['reviewed', 'resolved'] },
  })
    .select('name subject message rating createdAt')
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  res.status(200).json({ success: true, stories });
});
