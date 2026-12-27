import { Exam, Subject } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegex } from '../utils/dateUtils.js';

export const listExams = asyncHandler(async (req, res) => {
  const { type, subject, search = '', prepStatus } = req.query;
  const filter = { user: req.user._id };

  if (type && ['semester', 'internal', 'quiz'].includes(type)) {
    filter.type = type;
  }
  if (subject) filter.subject = subject;
  if (prepStatus && ['not_started', 'in_progress', 'ready', 'completed'].includes(prepStatus)) {
    filter.prepStatus = prepStatus;
  }
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { venue: rx }, { notes: rx }];
  }

  const exams = await Exam.find(filter)
    .populate('subject', 'name code color faculty')
    .sort({ examDate: 1 });

  return sendSuccess(res, {
    message: 'Examinations loaded.',
    data: { exams },
  });
});

export const getExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, user: req.user._id }).populate(
    'subject',
    'name code color faculty'
  );
  if (!exam) throw ApiError.notFound('Examination not found.');
  return sendSuccess(res, { data: { exam } });
});

export const createExam = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
  if (!subject) throw ApiError.badRequest('Selected subject was not found.');

  const syllabusItems = Array.isArray(req.body.syllabusItems)
    ? req.body.syllabusItems
        .filter((i) => i && String(i.topic || '').trim())
        .map((i) => ({
          topic: String(i.topic).trim(),
          unit: String(i.unit || '').trim(),
          completed: Boolean(i.completed),
          completedAt: i.completed ? new Date() : null,
        }))
    : [];

  const exam = await Exam.create({
    user: req.user._id,
    subject: subject._id,
    title: req.body.title,
    type: req.body.type || 'semester',
    examDate: new Date(req.body.examDate),
    startTime: req.body.startTime || '09:30',
    durationMinutes: req.body.durationMinutes ? Number(req.body.durationMinutes) : 180,
    venue: req.body.venue || '',
    totalMarks: req.body.totalMarks ? Number(req.body.totalMarks) : 100,
    prepStatus: req.body.prepStatus || 'not_started',
    syllabusItems,
    notes: req.body.notes || '',
  });

  await exam.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Examination scheduled successfully.',
    data: { exam },
  });
});

export const updateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, user: req.user._id });
  if (!exam) throw ApiError.notFound('Examination not found.');

  if (req.body.subject && String(req.body.subject) !== String(exam.subject)) {
    const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
    if (!subject) throw ApiError.badRequest('Selected subject was not found.');
    exam.subject = subject._id;
  }

  const fields = ['title', 'type', 'startTime', 'durationMinutes', 'venue', 'totalMarks', 'prepStatus', 'notes'];
  for (const field of fields) {
    if (req.body[field] !== undefined) exam[field] = req.body[field];
  }
  if (req.body.examDate !== undefined) {
    exam.examDate = new Date(req.body.examDate);
  }
  if (Array.isArray(req.body.syllabusItems)) {
    exam.syllabusItems = req.body.syllabusItems
      .filter((i) => i && String(i.topic || '').trim())
      .map((i) => ({
        topic: String(i.topic).trim(),
        unit: String(i.unit || '').trim(),
        completed: Boolean(i.completed),
        completedAt: i.completed ? i.completedAt || new Date() : null,
      }));
  }

  await exam.save();
  await exam.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    message: 'Examination updated successfully.',
    data: { exam },
  });
});

export const addSyllabusItem = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, user: req.user._id });
  if (!exam) throw ApiError.notFound('Examination not found.');

  exam.syllabusItems.push({
    topic: req.body.topic,
    unit: req.body.unit || '',
    completed: false,
  });

  if (exam.prepStatus === 'ready') {
    exam.prepStatus = 'in_progress';
  }

  await exam.save();
  await exam.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Syllabus topic added.',
    data: { exam },
  });
});

export const toggleSyllabusItem = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, user: req.user._id });
  if (!exam) throw ApiError.notFound('Examination not found.');

  const item = exam.syllabusItems.id(req.params.itemId);
  if (!item) throw ApiError.notFound('Syllabus topic not found.');

  item.completed = !item.completed;
  item.completedAt = item.completed ? new Date() : null;

  const doneCount = exam.syllabusItems.filter((i) => i.completed).length;
  if (doneCount === 0 && exam.prepStatus !== 'completed') {
    exam.prepStatus = 'not_started';
  } else if (doneCount === exam.syllabusItems.length && exam.prepStatus !== 'completed') {
    exam.prepStatus = 'ready';
  } else if (exam.prepStatus !== 'completed') {
    exam.prepStatus = 'in_progress';
  }

  await exam.save();
  await exam.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    message: 'Syllabus progress updated.',
    data: { exam },
  });
});

export const deleteSyllabusItem = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, user: req.user._id });
  if (!exam) throw ApiError.notFound('Examination not found.');

  const item = exam.syllabusItems.id(req.params.itemId);
  if (!item) throw ApiError.notFound('Syllabus topic not found.');

  item.deleteOne();
  await exam.save();
  await exam.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    message: 'Syllabus topic removed.',
    data: { exam },
  });
});

export const deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!exam) throw ApiError.notFound('Examination not found.');
  return sendSuccess(res, { message: 'Examination deleted successfully.' });
});
