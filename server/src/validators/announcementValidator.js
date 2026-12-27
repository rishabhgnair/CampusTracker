import { body, param } from 'express-validator';

export const announcementIdValidator = [
  param('id').isMongoId().withMessage('Invalid announcement ID.'),
];

export const createAnnouncementValidator = [
  body('title').trim().isLength({ min: 3, max: 160 }).withMessage('Title is required.'),
  body('content').trim().isLength({ min: 5, max: 3000 }).withMessage('Content is required.'),
  body('category').optional().isIn(['academic', 'exam', 'holiday', 'event', 'urgent']),
  body('department').optional().trim().isLength({ max: 80 }),
  body('semester').optional().trim().isLength({ max: 40 }),
  body('pinned').optional().isBoolean(),
  body('expiresAt').optional({ nullable: true, checkFalsy: true }).isISO8601(),
];
