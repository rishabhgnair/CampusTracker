import { Router } from 'express';
import requireAuth from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { buildAnalyticsData } from '../services/analyticsService.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = await buildAnalyticsData(req.user._id);
    return sendSuccess(res, {
      message: 'Analytics data loaded.',
      data,
    });
  })
);

export default router;
