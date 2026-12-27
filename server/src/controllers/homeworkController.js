import { Homework, Subject } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegex } from '../utils/dateUtils.js';

export const listHomework = asyncHandler(async (req, res) => {
  const { subject, status, priority, search = '' } = req.query;
  const filter = { user: req.user._id };

  if (subject) filter.subject = subject;
  if (status && ['pending', 'in_progress', 'completed'].includes(status)) filter.status = status;
  if (priority && ['low', 'medium', 'high'].includes(priority)) filter.priority = priority;
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }

  const homework = await Homework.find(filter)
    .populate('subject', 'name code color')
    .sort({ dueDate: 1 });

  return sendSuccess(res, {
    message: 'Homework loaded.',
    data: { homework },
  });
});

export const createHomework = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
  if (!subject) throw ApiError.badRequest('Selected subject was not found.');

  const status = req.body.status || 'pending';
  const item = await Homework.create({
    user: req.user._id,
    subject: subject._id,
    title: req.body.title,
    description: req.body.description || '',
    dueDate: new Date(req.body.dueDate),
    priority: req.body.priority || 'medium',
    status,
    completedAt: status === 'completed' ? new Date() : null,
  });

  await item.populate('subject', 'name code color');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Homework added successfully.',
    data: { homework: item },
  });
});

export const updateHomework = asyncHandler(async (req, res) => {
  const item = await Homework.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) throw ApiError.notFound('Homework not found.');

  if (req.body.subject && String(req.body.subject) !== String(item.subject)) {
    const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
    if (!subject) throw ApiError.badRequest('Selected subject was not found.');
    item.subject = subject._id;
  }

  for (const field of ['title', 'description', 'priority']) {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }
  if (req.body.dueDate !== undefined) item.dueDate = new Date(req.body.dueDate);
  if (req.body.status !== undefined) {
    item.status = req.body.status;
    item.completedAt = req.body.status === 'completed' ? item.completedAt || new Date() : null;
  }

  await item.save();
  await item.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: 'Homework updated.',
    data: { homework: item },
  });
});

export const toggleHomework = asyncHandler(async (req, res) => {
  const item = await Homework.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) throw ApiError.notFound('Homework not found.');

  item.status = item.status === 'completed' ? 'pending' : 'completed';
  item.completedAt = item.status === 'completed' ? new Date() : null;
  await item.save();
  await item.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: item.status === 'completed' ? 'Homework completed!' : 'Homework reopened.',
    data: { homework: item },
  });
});

export const deleteHomework = asyncHandler(async (req, res) => {
  const item = await Homework.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) throw ApiError.notFound('Homework not found.');
  return sendSuccess(res, { message: 'Homework deleted.' });
});
