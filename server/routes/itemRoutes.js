import express from 'express';
import {
  createItem,
  deleteItem,
  getItemById,
  getItems,
  getMyItems,
  getPublicStats,
  markItemReturned,
  updateItem,
} from '../controllers/itemController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { uploadItemImages } from '../middleware/uploadMiddleware.js';
import { itemValidation } from '../middleware/validators.js';

const router = express.Router();

router.get('/stats', getPublicStats);
router.get('/mine', protect, getMyItems);
router.get('/', optionalAuth, getItems);
router.get('/:id', optionalAuth, getItemById);

// Parse multipart form-data images first so express-validator inspects req.body cleanly.
router.post('/', protect, uploadItemImages.array('images', 4), itemValidation, createItem);
router.put('/:id', protect, uploadItemImages.array('images', 4), itemValidation, updateItem);
router.patch('/:id/return', protect, markItemReturned);
router.delete('/:id', protect, deleteItem);

export default router;
