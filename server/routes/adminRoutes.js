import express from 'express';
import {
  adminRemoveItem,
  auditOrphanedUploads,
  cleanupOrphanedUploads,
  exportCsv,
  getActivityLogs,
  getAdminClaims,
  getAdminFeedback,
  getAdminFlags,
  getAdminItems,
  getAnalytics,
  getStudents,
  resolveListingFlag,
  reviewClaim,
  reviewFeedback,
  reviewItem,
  toggleUserStatus,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

// Every administrative endpoint strictly requires a valid JWT and role === 'admin'.
router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/items', getAdminItems);
router.patch('/items/:id/review', validateObjectIdParam('id'), reviewItem);
router.delete('/items/:id', validateObjectIdParam('id'), adminRemoveItem);
router.get('/claims', getAdminClaims);
router.patch('/claims/:id/review', validateObjectIdParam('id'), reviewClaim);
router.get('/users', getStudents);
router.patch('/users/:id/status', validateObjectIdParam('id'), toggleUserStatus);
router.get('/logs', getActivityLogs);
router.get('/export', exportCsv);
router.get('/feedback', getAdminFeedback);
router.patch('/feedback/:id', validateObjectIdParam('id'), reviewFeedback);
router.get('/flags', getAdminFlags);
router.patch('/flags/:id', validateObjectIdParam('id'), resolveListingFlag);
router.get('/uploads/audit', auditOrphanedUploads);
router.post('/uploads/cleanup', cleanupOrphanedUploads);

export default router;
