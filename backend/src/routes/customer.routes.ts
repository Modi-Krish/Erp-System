import { Router } from 'express';
import * as customerController from '../controllers/customer.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';
import { createCustomerSchema, updateCustomerSchema } from '../validators/customer.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// All customer routes require authentication
router.use(authMiddleware);

// GET /api/customers - All authenticated users can view
router.get('/', asyncHandler(customerController.getAll));

// GET /api/customers/:id - All authenticated users can view
router.get('/:id', asyncHandler(customerController.getById));

// POST /api/customers - Admin and Sales only
router.post(
  '/',
  authorize('ADMIN', 'SALES'),
  validate(createCustomerSchema),
  asyncHandler(customerController.create)
);

// PUT /api/customers/:id - Admin and Sales only
router.put(
  '/:id',
  authorize('ADMIN', 'SALES'),
  validate(updateCustomerSchema),
  asyncHandler(customerController.update)
);

// DELETE /api/customers/:id - Admin only
router.delete(
  '/:id',
  authorize('ADMIN'),
  asyncHandler(customerController.remove)
);

export default router;
