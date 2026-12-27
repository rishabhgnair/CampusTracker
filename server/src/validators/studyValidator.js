import { body, param } from 'express-validator';

export const studyIdValidator = [
  param('id').isMongoId().withMessage('Invalid ID.'),
];

export const createSessionValidator = [
  body('title').trim().isLength({ min: 2, max: 140 }).withMessage('Session title is required.'),
  body('subject').optional({ nullable: true, checkFalsy: true }).isMongoId(),
  body('date').optional().isISO8601(),
  body('plannedMinutes').optional().isInt({ min: 5, max: 600 }),
  body('durationMinutes').optional().isInt({ min: 0, max: 600 }),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('focusRating').optional({ nullable: true }).isInt({ min: 1, max: 5 }),
  body('status').optional().isIn(['planned', 'completed', 'skipped']),
  body('notes').optional().trim().isLength({ max: 800 }),
];

export const createGoalValidator = [
  body('title').trim().isLength({ min: 2, max: 140 }).withMessage('Goal title is required.'),
  body('subject').optional({ nullable: true, checkFalsy: true }).isMongoId(),
  body('scope').optional().isIn(['daily', 'weekly']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('targetMinutes').optional().isInt({ min: 0, max: 4200 }),
  body('completedMinutes').optional().isInt({ min: 0, max: 4200 }),
  body('isRevisionItem').optional().isBoolean(),
  body('dueDate').optional({ nullable: true, checkFalsy: true }).isISO8601(),
];
