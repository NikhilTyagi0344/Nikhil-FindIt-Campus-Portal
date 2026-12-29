import express from 'express';
import {
  clearSearchHistory,
  deleteSavedSearch,
  getMyActivityHistory,
  getSearchPreferences,
  getStudentDashboard,
  recordSearchHistory,
  removeAvatar,
  saveSearchPreference,
  updateProfile,
  uploadAvatar,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadAvatarImage } from '../middleware/uploadMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';
import { profileUpdateValidation, savedSearchValidation } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getStudentDashboard);
router.put('/profile', profileUpdateValidation, updateProfile);
router.post('/avatar', uploadAvatarImage.single('avatar'), uploadAvatar);
router.delete('/avatar', removeAvatar);
router.get('/activity', getMyActivityHistory);
router.get('/search-preferences', getSearchPreferences);
router.post('/search-history', recordSearchHistory);
router.delete('/search-history', clearSearchHistory);
router.post('/saved-searches', savedSearchValidation, saveSearchPreference);
router.delete('/saved-searches/:searchId', validateObjectIdParam('searchId'), deleteSavedSearch);

export default router;
