import { User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { generateResetToken, hashToken, signAuthToken } from '../utils/token.js';
import env from '../config/env.js';
import { isEmailConfigured, sendPasswordResetEmail } from './emailService.js';

const AVATAR_COLORS = ['#4F46E5', '#7C3AED', '#2563EB', '#0891B2', '#059669', '#D97706'];

export async function registerUser({ name, email, password, college, branch, semester, enrollmentNo }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists.');
  }

  const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: 'student', // Public registration always creates a student account
    college: college || '',
    branch: branch || '',
    semester: semester ? Number(semester) : 1,
    enrollmentNo: enrollmentNo || '',
    avatarColor,
    lastLoginAt: new Date(),
  });

  const token = signAuthToken(user);
  return { user, token };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signAuthToken(user);
  return { user, token };
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Avoid email enumeration in production
    return {
      message: 'If an account matches that email, a password reset link has been generated.',
      emailSent: false,
      devResetToken: null,
    };
  }

  const { rawToken, hashedToken } = generateResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
  const mailResult = await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetUrl,
  });

  return {
    message: 'If an account matches that email, a password reset link has been generated.',
    emailSent: mailResult.delivered,
    // In non-production or when SMTP isn't configured, expose preview token so the demo flow is testable
    devResetToken: !env.isProd || !isEmailConfigured() ? rawToken : null,
  };
}

export async function resetPassword({ token, password }) {
  const hashed = hashToken(token);
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw ApiError.badRequest('This reset token is invalid or has expired.');
  }

  user.password = password;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  const authToken = signAuthToken(user);
  return { user, token: authToken };
}

export async function changeUserPassword({ userId, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw ApiError.notFound('User not found.');
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw ApiError.badRequest('Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();
  return user;
}
