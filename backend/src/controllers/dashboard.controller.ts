import { Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service';

/**
 * GET /api/dashboard/stats
 */
export async function getStats(_req: Request, res: Response): Promise<void> {
  const stats = await dashboardService.getDashboardStats();

  res.json({
    success: true,
    data: stats,
  });
}
