import { body, param } from 'express-validator';

export const reminderIdValidator = [
  param('id').isMongoId().withMessage('Invalid reminder ID.'),
];

export const createReminderValidator = [
  body('title').trim().isLength({ min: 2, max: 140 }).withMessage('Reminder title is required.'),
  body('description').optional().trim().isLength({ max: 600 }),
  body('remindAt').isISO8601().withMessage('Valid reminder date and time is required.'),
  body('interval').optional().isIn(['once', 'daily', 'weekly']),
  body('channel').optional().isIn(['in_app', 'email', 'both']),
  body('relatedType').optional().isIn(['assignment', 'exam', 'homework', 'practical', 'custom']),
];

export const updateReminderValidator = [
  ...reminderIdValidator,
  body('title').optional().trim().isLength({ min: 2, max: 140 }),
  body('description').optional().trim().isLength({ max: 600 }),
  body('remindAt').optional().isISO8601(),
  body('interval').optional().isIn(['once', 'daily', 'weekly']),
  body('channel').optional().isIn(['in_app', 'email', 'both']),
  body('status').optional().isIn(['active', 'triggered', 'dismissed']),
];
