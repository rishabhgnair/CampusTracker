import { body, param } from 'express-validator';

export const subjectIdValidator = [
  param('id').isMongoId().withMessage('Invalid subject ID.'),
];

export const createSubjectValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Subject name must be between 2 and 100 characters.'),
  body('code')
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('Subject code must be between 2 and 20 characters.'),
  body('faculty').optional().trim().isLength({ max: 100 }),
  body('credits').optional().isInt({ min: 1, max: 10 }),
  body('semester').optional().isInt({ min: 1, max: 12 }),
  body('color')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('Color must be a valid hex value.'),
  body('description').optional().trim().isLength({ max: 400 }),
];

export const updateSubjectValidator = [
  ...subjectIdValidator,
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('code').optional().trim().isLength({ min: 2, max: 20 }),
  body('faculty').optional().trim().isLength({ max: 100 }),
  body('credits').optional().isInt({ min: 1, max: 10 }),
  body('semester').optional().isInt({ min: 1, max: 12 }),
  body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  body('description').optional().trim().isLength({ max: 400 }),
];
