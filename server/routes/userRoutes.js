import express from 'express';
import { getStudentDashboard, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { profileUpdateValidation } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getStudentDashboard);
router.put('/profile', profileUpdateValidation, updateProfile);

export default router;
