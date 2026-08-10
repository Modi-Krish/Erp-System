import { z } from 'zod';

const challanItemSchema = z.object({
  product_id: z.string().uuid('Valid product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
});

export const createChallanSchema = z.object({
  customer_id: z.string().uuid('Valid customer ID is required'),
  items: z.array(challanItemSchema).min(1, 'At least one product is required'),
});

export const updateChallanSchema = z.object({
  customer_id: z.string().uuid().optional(),
  items: z.array(challanItemSchema).min(1).optional(),
});
