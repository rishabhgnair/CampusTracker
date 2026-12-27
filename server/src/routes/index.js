import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import subjectRoutes from './subjectRoutes.js';
import assignmentRoutes from './assignmentRoutes.js';
import examRoutes from './examRoutes.js';
import homeworkRoutes from './homeworkRoutes.js';
import practicalRoutes from './practicalRoutes.js';
import attendanceRoutes from './attendanceRoutes.js';
import noteRoutes from './noteRoutes.js';
import studyRoutes from './studyRoutes.js';
import reminderRoutes from './reminderRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import announcementRoutes from './announcementRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import calendarRoutes from './calendarRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import { getDbStatus } from '../config/db.js';
import { isEmailConfigured } from '../services/emailService.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'CampusTrack API',
    timestamp: new Date().toISOString(),
    database: getDbStatus(),
    emailConfigured: isEmailConfigured(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/subjects', subjectRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/exams', examRoutes);
router.use('/homework', homeworkRoutes);
router.use('/practicals', practicalRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/notes', noteRoutes);
router.use('/study-sessions', studyRoutes);
router.use('/reminders', reminderRoutes);
router.use('/notifications', notificationRoutes);
router.use('/announcements', announcementRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/calendar', calendarRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
