import express from 'express';
import {
  getMyFeedback,
  getPublicStories,
  submitFeedback,
} from '../controllers/feedbackController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { feedbackValidation } from '../middleware/validators.js';

const router = express.Router();

router.get('/stories', getPublicStories);
router.post('/', optionalAuth, feedbackValidation, submitFeedback);
router.get('/mine', protect, getMyFeedback);

export default router;
