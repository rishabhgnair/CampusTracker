import { body, param } from 'express-validator';

export const examIdValidator = [
  param('id').isMongoId().withMessage('Invalid exam ID.'),
];

export const createExamValidator = [
  body('subject').isMongoId().withMessage('Please select a valid subject.'),
  body('title').trim().isLength({ min: 2, max: 140 }).withMessage('Exam title is required.'),
  body('type').optional().isIn(['semester', 'internal', 'quiz']),
  body('examDate').isISO8601().withMessage('Please provide a valid exam date.'),
  body('startTime').optional().trim().isLength({ max: 20 }),
  body('durationMinutes').optional().isInt({ min: 10, max: 480 }),
  body('venue').optional().trim().isLength({ max: 120 }),
  body('totalMarks').optional().isFloat({ min: 1, max: 500 }),
  body('prepStatus').optional().isIn(['not_started', 'in_progress', 'ready', 'completed']),
  body('syllabusItems').optional().isArray(),
  body('notes').optional().trim().isLength({ max: 1500 }),
];

export const updateExamValidator = [
  ...examIdValidator,
  body('subject').optional().isMongoId(),
  body('title').optional().trim().isLength({ min: 2, max: 140 }),
  body('type').optional().isIn(['semester', 'internal', 'quiz']),
  body('examDate').optional().isISO8601(),
  body('startTime').optional().trim().isLength({ max: 20 }),
  body('durationMinutes').optional().isInt({ min: 10, max: 480 }),
  body('venue').optional().trim().isLength({ max: 120 }),
  body('totalMarks').optional().isFloat({ min: 1, max: 500 }),
  body('prepStatus').optional().isIn(['not_started', 'in_progress', 'ready', 'completed']),
  body('syllabusItems').optional().isArray(),
  body('notes').optional().trim().isLength({ max: 1500 }),
];

export const addSyllabusItemValidator = [
  ...examIdValidator,
  body('topic').trim().isLength({ min: 1, max: 160 }).withMessage('Topic name is required.'),
  body('unit').optional().trim().isLength({ max: 40 }),
];
