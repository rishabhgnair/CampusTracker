import { Router } from 'express';
import {
  createReminder,
  deleteReminder,
  getDailySummary,
  listReminders,
  runDigestScan,
  snoozeReminder,
  updateReminder,
} from '../controllers/reminderController.js';
import {
  createReminderValidator,
  reminderIdValidator,
  updateReminderValidator,
} from '../validators/reminderValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listReminders);
router.get('/daily-summary', getDailySummary);
router.post('/scan', runDigestScan);
router.post('/', createReminderValidator, validate, createReminder);
router.put('/:id', updateReminderValidator, validate, updateReminder);
router.post('/:id/snooze', reminderIdValidator, validate, snoozeReminder);
router.delete('/:id', reminderIdValidator, validate, deleteReminder);

export default router;
