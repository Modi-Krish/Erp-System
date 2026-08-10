import { Request, Response } from 'express';
import * as challanService from '../services/challan.service';
import { parsePagination } from '../types/api.types';

function getIdParam(req: Request): string {
  const { id } = req.params;
  return Array.isArray(id) ? id[0] : id;
}

/**
 * GET /api/challans
 */
export async function getAll(req: Request, res: Response): Promise<void> {
  const pagination = parsePagination(req.query);
  const filters = {
    status: req.query.status as string | undefined,
    customer_id: req.query.customer_id as string | undefined,
  };

  const result = await challanService.findAll(pagination, filters);

  res.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
}

/**
 * GET /api/challans/:id
 */
export async function getById(req: Request, res: Response): Promise<void> {
  const challan = await challanService.findById(getIdParam(req));

  res.json({
    success: true,
    data: challan,
  });
}

/**
 * POST /api/challans
 */
export async function create(req: Request, res: Response): Promise<void> {
  const challan = await challanService.create(req.body, req.user!.id);

  res.status(201).json({
    success: true,
    data: challan,
    message: 'Challan created successfully',
  });
}

/**
 * PUT /api/challans/:id
 */
export async function update(req: Request, res: Response): Promise<void> {
  const challan = await challanService.update(getIdParam(req), req.body);

  res.json({
    success: true,
    data: challan,
    message: 'Challan updated successfully',
  });
}

/**
 * POST /api/challans/:id/confirm
 */
export async function confirmChallan(req: Request, res: Response): Promise<void> {
  const challan = await challanService.confirmChallan(getIdParam(req), req.user!.id);

  res.json({
    success: true,
    data: challan,
    message: 'Challan confirmed and inventory updated successfully',
  });
}

/**
 * POST /api/challans/:id/cancel
 */
export async function cancelChallan(req: Request, res: Response): Promise<void> {
  const challan = await challanService.cancelChallan(getIdParam(req), req.user!.id);

  res.json({
    success: true,
    data: challan,
    message: 'Challan cancelled successfully',
  });
}
