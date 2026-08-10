import { Request, Response } from 'express';
import * as inventoryService from '../services/inventory.service';
import { parsePagination } from '../types/api.types';

/**
 * GET /api/inventory/movements
 */
export async function getMovements(req: Request, res: Response): Promise<void> {
  const pagination = parsePagination(req.query);
  const filters = {
    product_id: req.query.product_id as string | undefined,
    movement_type: req.query.movement_type as string | undefined,
  };

  const result = await inventoryService.getMovements(pagination, filters);

  res.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
}

/**
 * POST /api/inventory/movements
 */
export async function createMovement(req: Request, res: Response): Promise<void> {
  const movement = await inventoryService.createMovement(req.body, req.user!.id);

  res.status(201).json({
    success: true,
    data: movement,
    message: 'Stock movement recorded successfully',
  });
}
