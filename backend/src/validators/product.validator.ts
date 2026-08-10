import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(255),
  sku: z.string().min(1, 'SKU is required').max(100),
  category: z.string().min(1, 'Category is required').max(100),
  unit_price: z.number().min(0, 'Unit price must be 0 or greater'),
  current_stock: z.number().int().min(0, 'Stock cannot be negative').default(0),
  minimum_stock: z.number().int().min(0, 'Minimum stock cannot be negative').default(0),
  warehouse_location: z.string().min(1, 'Warehouse location is required').max(255),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  sku: z.string().min(1).max(100).optional(),
  category: z.string().min(1).max(100).optional(),
  unit_price: z.number().min(0).optional(),
  current_stock: z.number().int().min(0).optional(),
  minimum_stock: z.number().int().min(0).optional(),
  warehouse_location: z.string().min(1).max(255).optional(),
});
