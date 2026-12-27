import { Router } from 'express';
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncements,
  updateAnnouncement,
} from '../controllers/announcementController.js';
import {
  announcementIdValidator,
  createAnnouncementValidator,
} from '../validators/announcementValidator.js';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listAnnouncements);
router.post('/', createAnnouncementValidator, validate, createAnnouncement);
router.put('/:id', announcementIdValidator, validate, updateAnnouncement);
router.delete('/:id', announcementIdValidator, validate, deleteAnnouncement);

export default router;
