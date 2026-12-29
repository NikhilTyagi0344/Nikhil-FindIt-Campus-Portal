import express from 'express';
import {
  getMyBookmarks,
  removeBookmark,
  toggleBookmark,
} from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyBookmarks);
router.post('/:itemId', validateObjectIdParam('itemId'), toggleBookmark);
router.delete('/:itemId', validateObjectIdParam('itemId'), removeBookmark);

export default router;
