import { Router } from 'express';
import {
  createHomework,
  deleteHomework,
  listHomework,
  toggleHomework,
  updateHomework,
} from '../controllers/homeworkController.js';
import {
  createHomeworkValidator,
  homeworkIdValidator,
  updateHomeworkValidator,
} from '../validators/homeworkValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listHomework);
router.post('/', createHomeworkValidator, validate, createHomework);
router.put('/:id', updateHomeworkValidator, validate, updateHomework);
router.patch('/:id/toggle', homeworkIdValidator, validate, toggleHomework);
router.delete('/:id', homeworkIdValidator, validate, deleteHomework);

export default router;
