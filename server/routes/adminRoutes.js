import express from 'express';
import {
  adminRemoveItem,
  exportCsv,
  getActivityLogs,
  getAdminClaims,
  getAdminItems,
  getAnalytics,
  getStudents,
  reviewClaim,
  reviewItem,
  toggleUserStatus,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Every administrative endpoint strictly requires a valid JWT and role === 'admin'.
router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/items', getAdminItems);
router.patch('/items/:id/review', reviewItem);
router.delete('/items/:id', adminRemoveItem);
router.get('/claims', getAdminClaims);
router.patch('/claims/:id/review', reviewClaim);
router.get('/users', getStudents);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/logs', getActivityLogs);
router.get('/export', exportCsv);

export default router;
