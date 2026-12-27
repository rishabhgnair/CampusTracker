import { Router } from 'express';
import requireAuth from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { buildCalendarEvents } from '../services/calendarService.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const types = req.query.types
      ? String(req.query.types)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];
    const subject = req.query.subject ? String(req.query.subject) : undefined;

    const events = await buildCalendarEvents(req.user._id, { types, subject });
    return sendSuccess(res, {
      message: 'Calendar events loaded.',
      data: { events },
    });
  })
);

export default router;
