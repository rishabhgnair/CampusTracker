import { body, param } from 'express-validator';

export const homeworkIdValidator = [
  param('id').isMongoId().withMessage('Invalid homework ID.'),
];

export const createHomeworkValidator = [
  body('subject').isMongoId().withMessage('Please select a valid subject.'),
  body('title').trim().isLength({ min: 2, max: 140 }).withMessage('Title is required.'),
  body('description').optional().trim().isLength({ max: 1200 }),
  body('dueDate').isISO8601().withMessage('Valid due date is required.'),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
];

export const updateHomeworkValidator = [
  ...homeworkIdValidator,
  body('subject').optional().isMongoId(),
  body('title').optional().trim().isLength({ min: 2, max: 140 }),
  body('description').optional().trim().isLength({ max: 1200 }),
  body('dueDate').optional().isISO8601(),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
];
