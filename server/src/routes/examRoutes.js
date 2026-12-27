import { Router } from 'express';
import {
  addSyllabusItem,
  createExam,
  deleteExam,
  deleteSyllabusItem,
  getExam,
  listExams,
  toggleSyllabusItem,
  updateExam,
} from '../controllers/examController.js';
import {
  addSyllabusItemValidator,
  createExamValidator,
  examIdValidator,
  updateExamValidator,
} from '../validators/examValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listExams);
router.get('/:id', examIdValidator, validate, getExam);
router.post('/', createExamValidator, validate, createExam);
router.put('/:id', updateExamValidator, validate, updateExam);
router.post('/:id/syllabus', addSyllabusItemValidator, validate, addSyllabusItem);
router.patch('/:id/syllabus/:itemId/toggle', examIdValidator, validate, toggleSyllabusItem);
router.delete('/:id/syllabus/:itemId', examIdValidator, validate, deleteSyllabusItem);
router.delete('/:id', examIdValidator, validate, deleteExam);

export default router;
