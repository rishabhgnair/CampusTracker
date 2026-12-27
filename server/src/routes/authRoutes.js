import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  handleChangePassword,
  handleResetPassword,
  login,
  logout,
  register,
} from '../controllers/authController.js';
import {
  changePasswordValidator,
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
} from '../validators/authValidator.js';
import validate from '../middleware/validate.js';
import requireAuth from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authLimiter, registerValidator, validate, register);
router.post('/login', authLimiter, loginValidator, validate, login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, validate, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidator, validate, handleResetPassword);
router.put(
  '/change-password',
  requireAuth,
  changePasswordValidator,
  validate,
  handleChangePassword
);

export default router;
