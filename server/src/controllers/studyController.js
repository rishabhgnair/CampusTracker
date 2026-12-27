import { StudyGoal, StudySession, Subject } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { endOfDay, startOfDay, startOfWeek } from '../utils/dateUtils.js';

export const getStudyOverview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = startOfWeek(now);

  const [sessions, goals] = await Promise.all([
    StudySession.find({ user: userId })
      .populate('subject', 'name code color')
      .sort({ date: -1, createdAt: -1 })
      .limit(100),
    StudyGoal.find({ user: userId })
      .populate('subject', 'name code color')
      .sort({ completed: 1, priority: -1, createdAt: -1 }),
  ]);

  let todayMinutes = 0;
  let weekMinutes = 0;
  const subjectMinutesMap = new Map();

  for (const s of sessions) {
    if (s.status !== 'completed') continue;
    const d = new Date(s.date);
    const mins = s.durationMinutes || s.plannedMinutes || 0;
    if (d >= todayStart && d <= todayEnd) todayMinutes += mins;
    if (d >= weekStart) {
      weekMinutes += mins;
      const key = s.subject ? String(s.subject._id) : 'general';
      const existing = subjectMinutesMap.get(key) || {
        subjectId: key,
        name: s.subject?.name || 'General Study',
        color: s.subject?.color || '#6366F1',
        minutes: 0,
      };
      existing.minutes += mins;
      subjectMinutesMap.set(key, existing);
    }
  }

  return sendSuccess(res, {
    message: 'Study planner data loaded.',
    data: {
      sessions,
      goals,
      summary: {
        todayMinutes,
        weekMinutes,
        completedSessions: sessions.filter((s) => s.status === 'completed').length,
        plannedSessions: sessions.filter((s) => s.status === 'planned').length,
        completedGoals: goals.filter((g) => g.completed).length,
        totalGoals: goals.length,
        subjectBreakdown: Array.from(subjectMinutesMap.values()),
      },
    },
  });
});

export const createSession = asyncHandler(async (req, res) => {
  if (req.body.subject) {
    const sub = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
    if (!sub) throw ApiError.badRequest('Selected subject not found.');
  }

  const status = req.body.status || 'planned';
  const plannedMinutes = req.body.plannedMinutes ? Number(req.body.plannedMinutes) : 45;
  const session = await StudySession.create({
    user: req.user._id,
    subject: req.body.subject || null,
    title: req.body.title,
    date: req.body.date ? new Date(req.body.date) : new Date(),
    plannedMinutes,
    durationMinutes:
      req.body.durationMinutes !== undefined
        ? Number(req.body.durationMinutes)
        : status === 'completed'
        ? plannedMinutes
        : 0,
    priority: req.body.priority || 'medium',
    focusRating: req.body.focusRating || null,
    status,
    notes: req.body.notes || '',
  });

  await session.populate('subject', 'name code color');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Study session logged.',
    data: { session },
  });
});

export const updateSession = asyncHandler(async (req, res) => {
  const session = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) throw ApiError.notFound('Study session not found.');

  const fields = ['title', 'subject', 'plannedMinutes', 'durationMinutes', 'priority', 'focusRating', 'status', 'notes'];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      session[field] = req.body[field] === '' ? null : req.body[field];
    }
  }
  if (req.body.date !== undefined) session.date = new Date(req.body.date);
  if (session.status === 'completed' && session.durationMinutes === 0) {
    session.durationMinutes = session.plannedMinutes;
  }

  await session.save();
  await session.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: 'Study session updated.',
    data: { session },
  });
});

export const deleteSession = asyncHandler(async (req, res) => {
  const session = await StudySession.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!session) throw ApiError.notFound('Study session not found.');
  return sendSuccess(res, { message: 'Study session deleted.' });
});

export const createGoal = asyncHandler(async (req, res) => {
  if (req.body.subject) {
    const sub = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
    if (!sub) throw ApiError.badRequest('Selected subject not found.');
  }

  const goal = await StudyGoal.create({
    user: req.user._id,
    subject: req.body.subject || null,
    title: req.body.title,
    scope: req.body.scope || 'daily',
    priority: req.body.priority || 'medium',
    targetMinutes: req.body.targetMinutes !== undefined ? Number(req.body.targetMinutes) : 60,
    completedMinutes: req.body.completedMinutes !== undefined ? Number(req.body.completedMinutes) : 0,
    isRevisionItem: Boolean(req.body.isRevisionItem),
    completed: Boolean(req.body.completed),
    dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
  });

  await goal.populate('subject', 'name code color');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Study goal created.',
    data: { goal },
  });
});

export const toggleGoal = asyncHandler(async (req, res) => {
  const goal = await StudyGoal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) throw ApiError.notFound('Study goal not found.');

  goal.completed = !goal.completed;
  if (goal.completed && goal.completedMinutes < goal.targetMinutes) {
    goal.completedMinutes = goal.targetMinutes;
  }
  await goal.save();
  await goal.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: goal.completed ? 'Goal completed!' : 'Goal reopened.',
    data: { goal },
  });
});

export const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await StudyGoal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) throw ApiError.notFound('Study goal not found.');
  return sendSuccess(res, { message: 'Study goal deleted.' });
});
