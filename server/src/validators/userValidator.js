import { body } from 'express-validator';

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('college').optional().trim().isLength({ max: 120 }),
  body('branch').optional().trim().isLength({ max: 80 }),
  body('semester')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be between 1 and 12.'),
  body('enrollmentNo').optional().trim().isLength({ max: 40 }),
  body('bio').optional().trim().isLength({ max: 300 }),
  body('avatarColor')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('Avatar color must be a valid hex code.'),
];

export const updatePreferencesValidator = [
  body('theme')
    .optional()
    .isIn(['light', 'dark', 'system'])
    .withMessage('Theme must be light, dark, or system.'),
  body('attendanceThreshold')
    .optional()
    .isInt({ min: 50, max: 100 })
    .withMessage('Attendance threshold must be between 50 and 100.'),
  body('notificationPrefs').optional().isObject(),
  body('notificationPrefs.inApp').optional().isBoolean(),
  body('notificationPrefs.email').optional().isBoolean(),
  body('notificationPrefs.browser').optional().isBoolean(),
  body('notificationPrefs.dailySummary').optional().isBoolean(),
  body('notificationPrefs.overdueAlerts').optional().isBoolean(),
  body('notificationPrefs.examAlerts').optional().isBoolean(),
  body('notificationPrefs.defaultLeadMinutes')
    .optional()
    .isInt({ min: 5, max: 10080 }),
];
