import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Customer name is required').max(255),
  mobile: z.string().min(1, 'Mobile number is required').max(20),
  email: z.string().email('Valid email is required'),
  business_name: z.string().min(1, 'Business name is required').max(255),
  gst_number: z.string().max(50).optional().nullable(),
  customer_type: z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR'], {
    message: 'Customer type must be RETAIL, WHOLESALE, or DISTRIBUTOR',
  }),
  address: z.string().min(1, 'Address is required'),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE'], {
    message: 'Status must be LEAD, ACTIVE, or INACTIVE',
  }),
  follow_up_date: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const updateCustomerSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  mobile: z.string().min(1).max(20).optional(),
  email: z.string().email().optional(),
  business_name: z.string().min(1).max(255).optional(),
  gst_number: z.string().max(50).optional().nullable(),
  customer_type: z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR']).optional(),
  address: z.string().min(1).optional(),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).optional(),
  follow_up_date: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
