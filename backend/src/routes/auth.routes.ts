import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';
import { loginSchema } from '../validators/auth.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// POST /api/auth/login
router.post('/login', validate(loginSchema), asyncHandler(authController.login));

// GET /api/auth/me
router.get('/me', authMiddleware, asyncHandler(authController.getMe));

// GET /api/users (admin only)
router.get('/users', authMiddleware, authorize('ADMIN'), asyncHandler(authController.getAllUsers));

export default router;
