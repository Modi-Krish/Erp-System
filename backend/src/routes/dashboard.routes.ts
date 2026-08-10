import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

// GET /api/dashboard/stats - Available to all authenticated users
router.get('/stats', asyncHandler(dashboardController.getStats));

export default router;
