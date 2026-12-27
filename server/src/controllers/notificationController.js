import { Notification } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 40));
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(limit),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);

  return sendSuccess(res, {
    message: 'Notifications loaded.',
    data: { notifications, unreadCount },
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );
  if (!notification) throw ApiError.notFound('Notification not found.');

  const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
  return sendSuccess(res, {
    message: 'Notification marked as read.',
    data: { notification, unreadCount },
  });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  return sendSuccess(res, {
    message: 'All notifications marked as read.',
    data: { unreadCount: 0 },
  });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const deleted = await Notification.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!deleted) throw ApiError.notFound('Notification not found.');
  const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
  return sendSuccess(res, {
    message: 'Notification removed.',
    data: { unreadCount },
  });
});
