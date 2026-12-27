import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  changeUserPassword,
  loginUser,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully.',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  return sendSuccess(res, {
    message: 'Signed in successfully.',
    data: { user, token },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  return sendSuccess(res, {
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Authenticated user loaded.',
    data: { user: req.user },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await requestPasswordReset(req.body.email);
  return sendSuccess(res, {
    message: result.message,
    data: {
      emailSent: result.emailSent,
      devResetToken: result.devResetToken,
    },
  });
});

export const handleResetPassword = asyncHandler(async (req, res) => {
  const { user, token } = await resetPassword(req.body);
  return sendSuccess(res, {
    message: 'Password has been reset successfully.',
    data: { user, token },
  });
});

export const handleChangePassword = asyncHandler(async (req, res) => {
  await changeUserPassword({
    userId: req.user._id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });
  return sendSuccess(res, {
    message: 'Password updated successfully.',
  });
});
