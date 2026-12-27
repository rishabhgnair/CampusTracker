import { Router } from 'express';
import {
  createNote,
  deleteNote,
  downloadNoteFile,
  listNotes,
  togglePinNote,
  updateNote,
} from '../controllers/noteController.js';
import {
  createNoteValidator,
  noteIdValidator,
  updateNoteValidator,
} from '../validators/noteValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { upload } from '../config/upload.js';

const router = Router();

router.use(requireAuth);

router.get('/', listNotes);
router.post('/', upload.single('file'), createNoteValidator, validate, createNote);
router.put('/:id', upload.single('file'), updateNoteValidator, validate, updateNote);
router.patch('/:id/pin', noteIdValidator, validate, togglePinNote);
router.get('/:id/download', noteIdValidator, validate, downloadNoteFile);
router.delete('/:id', noteIdValidator, validate, deleteNote);

export default router;
