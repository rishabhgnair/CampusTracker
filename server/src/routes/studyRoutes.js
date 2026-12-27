import { Router } from 'express';
import {
  createGoal,
  createSession,
  deleteGoal,
  deleteSession,
  getStudyOverview,
  toggleGoal,
  updateSession,
} from '../controllers/studyController.js';
import {
  createGoalValidator,
  createSessionValidator,
  studyIdValidator,
} from '../validators/studyValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', getStudyOverview);
router.post('/sessions', createSessionValidator, validate, createSession);
router.put('/sessions/:id', studyIdValidator, validate, updateSession);
router.delete('/sessions/:id', studyIdValidator, validate, deleteSession);

router.post('/goals', createGoalValidator, validate, createGoal);
router.patch('/goals/:id/toggle', studyIdValidator, validate, toggleGoal);
router.delete('/goals/:id', studyIdValidator, validate, deleteGoal);

export default router;
