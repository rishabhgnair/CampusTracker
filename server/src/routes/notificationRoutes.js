import { Router } from 'express';
import {
  deleteNotification,
  listNotifications,
  markAllAsRead,
  markAsRead,
} from '../controllers/notificationController.js';
import { param } from 'express-validator';
import requireAuth from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', listNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', [param('id').isMongoId()], validate, markAsRead);
router.delete('/:id', [param('id').isMongoId()], validate, deleteNotification);

export default router;
