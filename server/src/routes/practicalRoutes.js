import { Router } from 'express';
import {
  createPractical,
  deletePractical,
  listPracticals,
  toggleExperiment,
  toggleFileSubmission,
  updatePractical,
} from '../controllers/practicalController.js';
import {
  createPracticalValidator,
  practicalIdValidator,
  updatePracticalValidator,
} from '../validators/practicalValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listPracticals);
router.post('/', createPracticalValidator, validate, createPractical);
router.put('/:id', updatePracticalValidator, validate, updatePractical);
router.patch('/:id/experiments/:expId/toggle', practicalIdValidator, validate, toggleExperiment);
router.patch('/:id/file-submitted', practicalIdValidator, validate, toggleFileSubmission);
router.delete('/:id', practicalIdValidator, validate, deletePractical);

export default router;
