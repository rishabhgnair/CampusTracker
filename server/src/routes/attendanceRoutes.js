import { Router } from 'express';
import {
  deleteAttendance,
  listAttendance,
  markClassAttendance,
  updateAttendanceById,
  upsertAttendance,
} from '../controllers/attendanceController.js';
import {
  attendanceIdValidator,
  markAttendanceValidator,
  upsertAttendanceValidator,
} from '../validators/attendanceValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listAttendance);
router.post('/', upsertAttendanceValidator, validate, upsertAttendance);
router.put('/:id', attendanceIdValidator, validate, updateAttendanceById);
router.post('/:id/mark', markAttendanceValidator, validate, markClassAttendance);
router.delete('/:id', attendanceIdValidator, validate, deleteAttendance);

export default router;
