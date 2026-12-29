import express from 'express';
import {
  createClaim,
  getClaimById,
  getMyClaims,
  withdrawClaim,
} from '../controllers/claimController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadClaimProofImage } from '../middleware/uploadMiddleware.js';
import { claimValidation } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.get('/mine', getMyClaims);
router.post('/', uploadClaimProofImage.single('proofImage'), claimValidation, createClaim);
router.get('/:id', getClaimById);
router.patch('/:id/withdraw', withdrawClaim);

export default router;
