import express from 'express';
import {
  checkDuplicateListings,
  createItem,
  deleteItem,
  flagInappropriateListing,
  getItemById,
  getItems,
  getMyItems,
  getPublicStats,
  getSearchSuggestions,
  markItemReturned,
  renewItemReport,
  updateItem,
} from '../controllers/itemController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { uploadItemImages } from '../middleware/uploadMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';
import { flagListingValidation, itemValidation } from '../middleware/validators.js';

const router = express.Router();

router.get('/stats', getPublicStats);
router.get('/suggestions', getSearchSuggestions);
router.get('/mine', protect, getMyItems);
router.post('/check-duplicates', protect, checkDuplicateListings);
router.get('/', optionalAuth, getItems);
router.get('/:id', validateObjectIdParam('id'), optionalAuth, getItemById);

// Parse multipart form-data images first so express-validator inspects req.body cleanly.
router.post('/', protect, uploadItemImages.array('images', 4), itemValidation, createItem);
router.put('/:id', validateObjectIdParam('id'), protect, uploadItemImages.array('images', 4), itemValidation, updateItem);
router.patch('/:id/return', validateObjectIdParam('id'), protect, markItemReturned);
router.patch('/:id/renew', validateObjectIdParam('id'), protect, renewItemReport);
router.post('/:id/flag', validateObjectIdParam('id'), protect, flagListingValidation, flagInappropriateListing);
router.delete('/:id', validateObjectIdParam('id'), protect, deleteItem);

export default router;
