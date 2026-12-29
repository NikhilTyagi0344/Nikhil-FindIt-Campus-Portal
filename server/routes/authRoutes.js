import express from 'express';
import {
  changePassword,
  getMe,
  login,
  logout,
  register,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import {
  changePasswordValidation,
  loginValidation,
  registerValidation,
} from '../middleware/validators.js';

const router = express.Router();

router.post('/register', authRateLimiter, registerValidation, register);
router.post('/login', authRateLimiter, loginValidation, login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePasswordValidation, changePassword);

export default router;
