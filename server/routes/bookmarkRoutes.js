import express from 'express';
import {
  getMyBookmarks,
  removeBookmark,
  toggleBookmark,
} from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyBookmarks);
router.post('/:itemId', toggleBookmark);
router.delete('/:itemId', removeBookmark);

export default router;
