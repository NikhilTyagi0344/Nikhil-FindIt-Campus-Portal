import express from 'express';
import {
  deleteNotification,
  getMyNotifications,
  markAllAsRead,
  markAsRead,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', validateObjectIdParam('id'), markAsRead);
router.delete('/:id', validateObjectIdParam('id'), deleteNotification);

export default router;
