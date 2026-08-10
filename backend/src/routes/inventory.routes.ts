import { Router } from 'express';
import * as inventoryController from '../controllers/inventory.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';
import { createMovementSchema } from '../validators/inventory.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

// GET /api/inventory/movements - All authenticated users can view
router.get('/movements', asyncHandler(inventoryController.getMovements));

// POST /api/inventory/movements - Admin and Warehouse
router.post(
  '/movements',
  authorize('ADMIN', 'WAREHOUSE'),
  validate(createMovementSchema),
  asyncHandler(inventoryController.createMovement)
);

export default router;
