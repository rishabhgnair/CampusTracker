import { Practical, Subject } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegex } from '../utils/dateUtils.js';

export const listPracticals = asyncHandler(async (req, res) => {
  const { subject, status, search = '' } = req.query;
  const filter = { user: req.user._id };

  if (subject) filter.subject = subject;
  if (status && ['pending', 'in_progress', 'completed'].includes(status)) filter.status = status;
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { experimentNo: rx }, { labManualRef: rx }, { description: rx }];
  }

  const practicals = await Practical.find(filter)
    .populate('subject', 'name code color')
    .sort({ submissionDeadline: 1 });

  return sendSuccess(res, {
    message: 'Practicals loaded.',
    data: { practicals },
  });
});

export const createPractical = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
  if (!subject) throw ApiError.badRequest('Selected subject was not found.');

  const experiments = Array.isArray(req.body.experiments)
    ? req.body.experiments
        .filter((e) => e && String(e.name || '').trim())
        .map((e) => ({
          name: String(e.name).trim(),
          performed: Boolean(e.performed),
          recordWritten: Boolean(e.recordWritten),
          completedAt: e.performed && e.recordWritten ? new Date() : null,
        }))
    : [];

  const fileSubmitted = Boolean(req.body.fileSubmitted);
  const practical = await Practical.create({
    user: req.user._id,
    subject: subject._id,
    title: req.body.title,
    experimentNo: req.body.experimentNo || '',
    labManualRef: req.body.labManualRef || '',
    description: req.body.description || '',
    submissionDeadline: new Date(req.body.submissionDeadline),
    fileSubmitted,
    fileSubmittedAt: fileSubmitted ? new Date() : null,
    status: req.body.status || (fileSubmitted ? 'completed' : 'pending'),
    experiments,
  });

  await practical.populate('subject', 'name code color');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Practical added successfully.',
    data: { practical },
  });
});

export const updatePractical = asyncHandler(async (req, res) => {
  const practical = await Practical.findOne({ _id: req.params.id, user: req.user._id });
  if (!practical) throw ApiError.notFound('Practical not found.');

  if (req.body.subject && String(req.body.subject) !== String(practical.subject)) {
    const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
    if (!subject) throw ApiError.badRequest('Selected subject was not found.');
    practical.subject = subject._id;
  }

  for (const field of ['title', 'experimentNo', 'labManualRef', 'description', 'status']) {
    if (req.body[field] !== undefined) practical[field] = req.body[field];
  }
  if (req.body.submissionDeadline !== undefined) {
    practical.submissionDeadline = new Date(req.body.submissionDeadline);
  }
  if (req.body.fileSubmitted !== undefined) {
    practical.fileSubmitted = Boolean(req.body.fileSubmitted);
    practical.fileSubmittedAt = practical.fileSubmitted ? practical.fileSubmittedAt || new Date() : null;
  }
  if (Array.isArray(req.body.experiments)) {
    practical.experiments = req.body.experiments
      .filter((e) => e && String(e.name || '').trim())
      .map((e) => ({
        name: String(e.name).trim(),
        performed: Boolean(e.performed),
        recordWritten: Boolean(e.recordWritten),
        completedAt: e.performed && e.recordWritten ? e.completedAt || new Date() : null,
      }));
  }

  await practical.save();
  await practical.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: 'Practical updated.',
    data: { practical },
  });
});

export const toggleExperiment = asyncHandler(async (req, res) => {
  const { field = 'performed' } = req.body;
  if (!['performed', 'recordWritten'].includes(field)) {
    throw ApiError.badRequest('Field must be performed or recordWritten.');
  }

  const practical = await Practical.findOne({ _id: req.params.id, user: req.user._id });
  if (!practical) throw ApiError.notFound('Practical not found.');

  const exp = practical.experiments.id(req.params.expId);
  if (!exp) throw ApiError.notFound('Experiment item not found.');

  exp[field] = !exp[field];
  exp.completedAt = exp.performed && exp.recordWritten ? new Date() : null;

  const allDone =
    practical.experiments.length > 0 &&
    practical.experiments.every((e) => e.performed && e.recordWritten);
  const anyDone = practical.experiments.some((e) => e.performed || e.recordWritten);

  if (allDone && practical.fileSubmitted) {
    practical.status = 'completed';
  } else if (anyDone || practical.fileSubmitted) {
    practical.status = 'in_progress';
  }

  await practical.save();
  await practical.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: 'Experiment progress updated.',
    data: { practical },
  });
});

export const toggleFileSubmission = asyncHandler(async (req, res) => {
  const practical = await Practical.findOne({ _id: req.params.id, user: req.user._id });
  if (!practical) throw ApiError.notFound('Practical not found.');

  practical.fileSubmitted = !practical.fileSubmitted;
  practical.fileSubmittedAt = practical.fileSubmitted ? new Date() : null;
  if (practical.fileSubmitted) {
    practical.status = 'completed';
  } else if (practical.status === 'completed') {
    practical.status = 'in_progress';
  }

  await practical.save();
  await practical.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: practical.fileSubmitted
      ? 'Practical file marked as submitted!'
      : 'Practical file submission unmarked.',
    data: { practical },
  });
});

export const deletePractical = asyncHandler(async (req, res) => {
  const practical = await Practical.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!practical) throw ApiError.notFound('Practical not found.');
  return sendSuccess(res, { message: 'Practical deleted.' });
});
