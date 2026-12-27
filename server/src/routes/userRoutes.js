import { Router } from 'express';
import {
  deleteAccount,
  getProfile,
  updatePreferences,
  updateProfile,
} from '../controllers/userController.js';
import {
  updatePreferencesValidator,
  updateProfileValidator,
} from '../validators/userValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidator, validate, updateProfile);
router.put('/preferences', updatePreferencesValidator, validate, updatePreferences);
router.delete('/account', deleteAccount);

export default router;
