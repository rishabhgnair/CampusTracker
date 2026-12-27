import { Assignment, Exam, Homework, Practical, Reminder } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { addDays, endOfDay } from '../utils/dateUtils.js';
import { generateUserDigestNotifications } from '../services/reminderService.js';

export const listReminders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { user: req.user._id };
  if (status && ['active', 'triggered', 'dismissed'].includes(status)) {
    filter.status = status;
  }

  const reminders = await Reminder.find(filter).sort({ remindAt: 1 });
  return sendSuccess(res, {
    message: 'Reminders loaded.',
    data: { reminders },
  });
});

export const getDailySummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const soon = endOfDay(addDays(now, 2));

  const [dueAssignments, overdueAssignments, upcomingExams, dueHomework, duePracticals] =
    await Promise.all([
      Assignment.find({ user: userId, status: { $ne: 'submitted' }, deadline: { $gte: now, $lte: soon } })
        .populate('subject', 'name code color')
        .sort({ deadline: 1 }),
      Assignment.find({ user: userId, status: { $ne: 'submitted' }, deadline: { $lt: now } })
        .populate('subject', 'name code color')
        .sort({ deadline: 1 }),
      Exam.find({ user: userId, examDate: { $gte: now, $lte: addDays(now, 7) } })
        .populate('subject', 'name code color')
        .sort({ examDate: 1 }),
      Homework.find({ user: userId, status: { $ne: 'completed' }, dueDate: { $lte: soon } })
        .populate('subject', 'name code color')
        .sort({ dueDate: 1 }),
      Practical.find({ user: userId, status: { $ne: 'completed' }, submissionDeadline: { $lte: soon } })
        .populate('subject', 'name code color')
        .sort({ submissionDeadline: 1 }),
    ]);

  return sendSuccess(res, {
    message: 'Daily task summary loaded.',
    data: {
      dueAssignments,
      overdueAssignments,
      upcomingExams,
      dueHomework,
      duePracticals,
    },
  });
});

export const runDigestScan = asyncHandler(async (req, res) => {
  const result = await generateUserDigestNotifications(req.user._id);
  return sendSuccess(res, {
    message: 'Deadline alerts refreshed.',
    data: result,
  });
});

export const createReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.create({
    user: req.user._id,
    title: req.body.title,
    description: req.body.description || '',
    remindAt: new Date(req.body.remindAt),
    interval: req.body.interval || 'once',
    channel: req.body.channel || 'in_app',
    relatedType: req.body.relatedType || 'custom',
    relatedId: req.body.relatedId || null,
    status: 'active',
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Reminder scheduled.',
    data: { reminder },
  });
});

export const updateReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id });
  if (!reminder) throw ApiError.notFound('Reminder not found.');

  for (const field of ['title', 'description', 'interval', 'channel', 'status']) {
    if (req.body[field] !== undefined) reminder[field] = req.body[field];
  }
  if (req.body.remindAt !== undefined) {
    reminder.remindAt = new Date(req.body.remindAt);
    if (reminder.remindAt > new Date()) {
      reminder.status = 'active';
    }
  }

  await reminder.save();
  return sendSuccess(res, {
    message: 'Reminder updated.',
    data: { reminder },
  });
});

export const snoozeReminder = asyncHandler(async (req, res) => {
  const minutes = Math.min(10080, Math.max(5, Number(req.body.minutes) || 60));
  const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id });
  if (!reminder) throw ApiError.notFound('Reminder not found.');

  reminder.remindAt = new Date(Date.now() + minutes * 60 * 1000);
  reminder.status = 'active';
  await reminder.save();

  return sendSuccess(res, {
    message: `Reminder snoozed for ${minutes} minutes.`,
    data: { reminder },
  });
});

export const deleteReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!reminder) throw ApiError.notFound('Reminder not found.');
  return sendSuccess(res, { message: 'Reminder deleted.' });
});
