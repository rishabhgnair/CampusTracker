import { body, param } from 'express-validator';

export const attendanceIdValidator = [
  param('id').isMongoId().withMessage('Invalid attendance record ID.'),
];

export const upsertAttendanceValidator = [
  body('subject').isMongoId().withMessage('Please select a valid subject.'),
  body('totalClasses')
    .isInt({ min: 0, max: 5000 })
    .withMessage('Total classes must be a non-negative integer.'),
  body('attendedClasses')
    .isInt({ min: 0, max: 5000 })
    .withMessage('Attended classes must be a non-negative integer.')
    .custom((value, { req }) => {
      if (Number(value) > Number(req.body.totalClasses)) {
        throw new Error('Attended classes cannot exceed total classes.');
      }
      return true;
    }),
  body('requiredPercentage').optional().isInt({ min: 50, max: 100 }),
];

export const markAttendanceValidator = [
  ...attendanceIdValidator,
  body('status')
    .isIn(['present', 'absent', 'cancelled'])
    .withMessage('Status must be present, absent, or cancelled.'),
  body('date').optional().isISO8601(),
  body('note').optional().trim().isLength({ max: 200 }),
];
