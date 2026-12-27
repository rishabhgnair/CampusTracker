import { body, param } from 'express-validator';

export const practicalIdValidator = [
  param('id').isMongoId().withMessage('Invalid practical ID.'),
];

export const createPracticalValidator = [
  body('subject').isMongoId().withMessage('Please select a valid subject.'),
  body('title').trim().isLength({ min: 2, max: 140 }).withMessage('Title is required.'),
  body('experimentNo').optional().trim().isLength({ max: 30 }),
  body('labManualRef').optional().trim().isLength({ max: 120 }),
  body('description').optional().trim().isLength({ max: 1500 }),
  body('submissionDeadline').isISO8601().withMessage('Valid submission deadline is required.'),
  body('fileSubmitted').optional().isBoolean(),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  body('experiments').optional().isArray(),
];

export const updatePracticalValidator = [
  ...practicalIdValidator,
  body('subject').optional().isMongoId(),
  body('title').optional().trim().isLength({ min: 2, max: 140 }),
  body('experimentNo').optional().trim().isLength({ max: 30 }),
  body('labManualRef').optional().trim().isLength({ max: 120 }),
  body('description').optional().trim().isLength({ max: 1500 }),
  body('submissionDeadline').optional().isISO8601(),
  body('fileSubmitted').optional().isBoolean(),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  body('experiments').optional().isArray(),
];
