import {
  Assignment,
  Attendance,
  Exam,
  Homework,
  Note,
  Notification,
  Practical,
  Reminder,
  StudyGoal,
  StudySession,
  Subject,
  User,
} from '../models/index.js';
import { deleteStoredFile } from '../config/upload.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import ApiError from '../utils/ApiError.js';

export const getProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Profile loaded.',
    data: { user: req.user },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'college', 'branch', 'semester', 'enrollmentNo', 'bio', 'avatarColor'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, {
    message: 'Profile updated successfully.',
    data: { user },
  });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw ApiError.notFound('User not found.');

  if (req.body.theme !== undefined) {
    user.theme = req.body.theme;
  }
  if (req.body.attendanceThreshold !== undefined) {
    user.attendanceThreshold = Number(req.body.attendanceThreshold);
    // Keep subject-level attendance records synchronized with the new default threshold if desired
    await Attendance.updateMany(
      { user: req.user._id },
      { $set: { requiredPercentage: user.attendanceThreshold } }
    );
  }
  if (req.body.notificationPrefs && typeof req.body.notificationPrefs === 'object') {
    const allowedPrefs = [
      'inApp',
      'email',
      'browser',
      'dailySummary',
      'overdueAlerts',
      'examAlerts',
      'defaultLeadMinutes',
    ];
    for (const key of allowedPrefs) {
      if (req.body.notificationPrefs[key] !== undefined) {
        user.notificationPrefs[key] = req.body.notificationPrefs[key];
      }
    }
  }

  await user.save();

  return sendSuccess(res, {
    message: 'Preferences updated successfully.',
    data: { user },
  });
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Clean up stored files owned by the user
  const [assignments, notes] = await Promise.all([
    Assignment.find({ user: userId }, 'attachments').lean(),
    Note.find({ user: userId }, 'file').lean(),
  ]);

  for (const a of assignments) {
    for (const att of a.attachments || []) {
      deleteStoredFile(att.filename);
    }
  }
  for (const n of notes) {
    deleteStoredFile(n.file?.filename);
  }

  await Promise.all([
    Assignment.deleteMany({ user: userId }),
    Exam.deleteMany({ user: userId }),
    Homework.deleteMany({ user: userId }),
    Practical.deleteMany({ user: userId }),
    Attendance.deleteMany({ user: userId }),
    Reminder.deleteMany({ user: userId }),
    Notification.deleteMany({ user: userId }),
    Note.deleteMany({ user: userId }),
    StudySession.deleteMany({ user: userId }),
    StudyGoal.deleteMany({ user: userId }),
    Subject.deleteMany({ user: userId }),
    User.findByIdAndDelete(userId),
  ]);

  return sendSuccess(res, {
    message: 'Your account and academic records have been permanently deleted.',
  });
});
