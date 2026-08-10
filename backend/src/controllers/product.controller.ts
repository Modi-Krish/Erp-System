import { Request, Response } from 'express';
import * as productService from '../services/product.service';
import { parsePagination } from '../types/api.types';

function getIdParam(req: Request): string {
  const { id } = req.params;
  return Array.isArray(id) ? id[0] : id;
}

/**
 * GET /api/products
 */
export async function getAll(req: Request, res: Response): Promise<void> {
  const pagination = parsePagination(req.query);
  const filters = {
    category: req.query.category as string | undefined,
    stockStatus: req.query.stockStatus as string | undefined,
  };

  const result = await productService.findAll(pagination, filters);

  res.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
}

/**
 * GET /api/products/categories
 */
export async function getCategories(_req: Request, res: Response): Promise<void> {
  const categories = await productService.getCategories();

  res.json({
    success: true,
    data: categories,
  });
}

/**
 * GET /api/products/:id
 */
export async function getById(req: Request, res: Response): Promise<void> {
  const product = await productService.findById(getIdParam(req));

  res.json({
    success: true,
    data: product,
  });
}

/**
 * POST /api/products
 */
export async function create(req: Request, res: Response): Promise<void> {
  const product = await productService.create(req.body);

  res.status(201).json({
    success: true,
    data: product,
    message: 'Product created successfully',
  });
}

/**
 * PUT /api/products/:id
 */
export async function update(req: Request, res: Response): Promise<void> {
  const product = await productService.update(getIdParam(req), req.body);

  res.json({
    success: true,
    data: product,
    message: 'Product updated successfully',
  });
}

/**
 * DELETE /api/products/:id
 */
export async function remove(req: Request, res: Response): Promise<void> {
  await productService.remove(getIdParam(req));

  res.json({
    success: true,
    message: 'Product deleted successfully',
  });
}
