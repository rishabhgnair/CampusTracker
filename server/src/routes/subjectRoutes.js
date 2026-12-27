import { Router } from 'express';
import {
  createSubject,
  deleteSubject,
  getSubject,
  listSubjects,
  updateSubject,
} from '../controllers/subjectController.js';
import {
  createSubjectValidator,
  subjectIdValidator,
  updateSubjectValidator,
} from '../validators/subjectValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listSubjects);
router.get('/:id', subjectIdValidator, validate, getSubject);
router.post('/', createSubjectValidator, validate, createSubject);
router.put('/:id', updateSubjectValidator, validate, updateSubject);
router.delete('/:id', subjectIdValidator, validate, deleteSubject);

export default router;
