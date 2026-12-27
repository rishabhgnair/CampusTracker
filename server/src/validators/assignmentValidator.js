import { body, param } from 'express-validator';

export const assignmentIdValidator = [
  param('id').isMongoId().withMessage('Invalid assignment ID.'),
];

export const createAssignmentValidator = [
  body('subject').isMongoId().withMessage('Please select a valid subject.'),
  body('title')
    .trim()
    .isLength({ min: 2, max: 140 })
    .withMessage('Title must be between 2 and 140 characters.'),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('faculty').optional().trim().isLength({ max: 100 }),
  body('deadline').isISO8601().withMessage('Please provide a valid submission deadline.'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level.'),
  body('status')
    .optional()
    .isIn(['pending', 'in_progress', 'submitted'])
    .withMessage('Invalid status.'),
  body('maxMarks').optional({ nullable: true }).isFloat({ min: 0, max: 500 }),
];

export const updateAssignmentValidator = [
  ...assignmentIdValidator,
  body('subject').optional().isMongoId().withMessage('Invalid subject ID.'),
  body('title').optional().trim().isLength({ min: 2, max: 140 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('faculty').optional().trim().isLength({ max: 100 }),
  body('deadline').optional().isISO8601(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('status').optional().isIn(['pending', 'in_progress', 'submitted']),
  body('submissionNote').optional().trim().isLength({ max: 500 }),
  body('maxMarks').optional({ nullable: true }).isFloat({ min: 0, max: 500 }),
];

export const submitAssignmentValidator = [
  ...assignmentIdValidator,
  body('submissionNote').optional().trim().isLength({ max: 500 }),
];
