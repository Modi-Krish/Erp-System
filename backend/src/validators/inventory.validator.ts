import { z } from 'zod';

export const createMovementSchema = z.object({
  product_id: z.string().uuid('Valid product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  movement_type: z.enum(['IN', 'OUT'], {
    message: 'Movement type must be IN or OUT',
  }),
  reason: z.string().min(1, 'Reason is required').max(500),
});
