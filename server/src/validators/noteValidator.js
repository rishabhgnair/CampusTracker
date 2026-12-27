import { body, param } from 'express-validator';

export const noteIdValidator = [
  param('id').isMongoId().withMessage('Invalid note ID.'),
];

export const createNoteValidator = [
  body('subject').isMongoId().withMessage('Please select a valid subject.'),
  body('title').trim().isLength({ min: 2, max: 140 }).withMessage('Title is required.'),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('resourceType').optional().isIn(['pdf', 'document', 'slides', 'link', 'note']),
  body('externalUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Please enter a valid URL.'),
];

export const updateNoteValidator = [
  ...noteIdValidator,
  body('subject').optional().isMongoId(),
  body('title').optional().trim().isLength({ min: 2, max: 140 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('resourceType').optional().isIn(['pdf', 'document', 'slides', 'link', 'note']),
  body('externalUrl').optional({ checkFalsy: true }).trim().isURL(),
];
