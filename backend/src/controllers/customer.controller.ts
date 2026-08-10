import { Request, Response } from 'express';
import * as customerService from '../services/customer.service';
import { parsePagination } from '../types/api.types';

function getIdParam(req: Request): string {
  const { id } = req.params;
  return Array.isArray(id) ? id[0] : id;
}

/**
 * GET /api/customers
 */
export async function getAll(req: Request, res: Response): Promise<void> {
  const pagination = parsePagination(req.query);
  const filters = {
    status: req.query.status as string | undefined,
    customer_type: req.query.customer_type as string | undefined,
  };

  const result = await customerService.findAll(pagination, filters);

  res.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
}

/**
 * GET /api/customers/:id
 */
export async function getById(req: Request, res: Response): Promise<void> {
  const customer = await customerService.findById(getIdParam(req));

  res.json({
    success: true,
    data: customer,
  });
}

/**
 * POST /api/customers
 */
export async function create(req: Request, res: Response): Promise<void> {
  const customer = await customerService.create(req.body);

  res.status(201).json({
    success: true,
    data: customer,
    message: 'Customer created successfully',
  });
}

/**
 * PUT /api/customers/:id
 */
export async function update(req: Request, res: Response): Promise<void> {
  const customer = await customerService.update(getIdParam(req), req.body);

  res.json({
    success: true,
    data: customer,
    message: 'Customer updated successfully',
  });
}

/**
 * DELETE /api/customers/:id
 */
export async function remove(req: Request, res: Response): Promise<void> {
  await customerService.remove(getIdParam(req));

  res.json({
    success: true,
    message: 'Customer deleted successfully',
  });
}
