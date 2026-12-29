import express from 'express';
import {
  createClaim,
  getClaimById,
  getClaimReceipt,
  getMyClaims,
  withdrawClaim,
} from '../controllers/claimController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadClaimProofImage } from '../middleware/uploadMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';
import { claimValidation } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.get('/mine', getMyClaims);
router.post('/', uploadClaimProofImage.single('proofImage'), claimValidation, createClaim);
router.get('/:id', validateObjectIdParam('id'), getClaimById);
router.get('/:id/receipt', validateObjectIdParam('id'), getClaimReceipt);
router.patch('/:id/withdraw', validateObjectIdParam('id'), withdrawClaim);

export default router;
