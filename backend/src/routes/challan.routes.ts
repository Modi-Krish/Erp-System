import { Router } from 'express';
import * as challanController from '../controllers/challan.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';
import { createChallanSchema, updateChallanSchema } from '../validators/challan.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

// GET /api/challans - All authenticated users
router.get('/', asyncHandler(challanController.getAll));

// GET /api/challans/:id - All authenticated users
router.get('/:id', asyncHandler(challanController.getById));

// POST /api/challans - Admin and Sales
router.post(
  '/',
  authorize('ADMIN', 'SALES'),
  validate(createChallanSchema),
  asyncHandler(challanController.create)
);

// PUT /api/challans/:id - Admin and Sales
router.put(
  '/:id',
  authorize('ADMIN', 'SALES'),
  validate(updateChallanSchema),
  asyncHandler(challanController.update)
);

// POST /api/challans/:id/confirm - Admin and Sales
router.post(
  '/:id/confirm',
  authorize('ADMIN', 'SALES'),
  asyncHandler(challanController.confirmChallan)
);

// POST /api/challans/:id/cancel - Admin and Sales
router.post(
  '/:id/cancel',
  authorize('ADMIN', 'SALES'),
  asyncHandler(challanController.cancelChallan)
);

export default router;
