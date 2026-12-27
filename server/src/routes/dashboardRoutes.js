import { Router } from 'express';
import requireAuth from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { buildDashboardData } from '../services/dashboardService.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = await buildDashboardData(req.user);
    return sendSuccess(res, {
      message: 'Dashboard data loaded.',
      data,
    });
  })
);

export default router;
