import { Router } from 'express';
import {
  createAssignment,
  deleteAssignment,
  deleteAttachment,
  downloadAttachment,
  getAssignment,
  listAssignments,
  submitAssignment,
  updateAssignment,
} from '../controllers/assignmentController.js';
import {
  assignmentIdValidator,
  createAssignmentValidator,
  submitAssignmentValidator,
  updateAssignmentValidator,
} from '../validators/assignmentValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { upload } from '../config/upload.js';

const router = Router();

router.use(requireAuth);

router.get('/', listAssignments);
router.get('/:id', assignmentIdValidator, validate, getAssignment);
router.post('/', upload.array('attachments', 5), createAssignmentValidator, validate, createAssignment);
router.put('/:id', upload.array('attachments', 5), updateAssignmentValidator, validate, updateAssignment);
router.post('/:id/submit', submitAssignmentValidator, validate, submitAssignment);
router.get('/:id/attachments/:attachmentId/download', assignmentIdValidator, validate, downloadAttachment);
router.delete('/:id/attachments/:attachmentId', assignmentIdValidator, validate, deleteAttachment);
router.delete('/:id', assignmentIdValidator, validate, deleteAssignment);

export default router;
