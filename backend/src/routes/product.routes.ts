import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';
import { createProductSchema, updateProductSchema } from '../validators/product.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

// GET /api/products - All authenticated users
router.get('/', asyncHandler(productController.getAll));

// GET /api/products/categories - All authenticated users
router.get('/categories', asyncHandler(productController.getCategories));

// GET /api/products/:id - All authenticated users
router.get('/:id', asyncHandler(productController.getById));

// POST /api/products - Admin and Warehouse
router.post(
  '/',
  authorize('ADMIN', 'WAREHOUSE'),
  validate(createProductSchema),
  asyncHandler(productController.create)
);

// PUT /api/products/:id - Admin and Warehouse
router.put(
  '/:id',
  authorize('ADMIN', 'WAREHOUSE'),
  validate(updateProductSchema),
  asyncHandler(productController.update)
);

// DELETE /api/products/:id - Admin and Warehouse
router.delete(
  '/:id',
  authorize('ADMIN', 'WAREHOUSE'),
  asyncHandler(productController.remove)
);

export default router;
