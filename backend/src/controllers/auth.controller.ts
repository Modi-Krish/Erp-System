import { Request, Response } from 'express';
import * as authService from '../services/auth.service';

/**
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  const result = await authService.login(email, password);

  res.json({
    success: true,
    data: result,
    message: 'Login successful',
  });
}

/**
 * GET /api/auth/me
 */
export async function getMe(req: Request, res: Response): Promise<void> {
  const user = await authService.getMe(req.user!.id);

  res.json({
    success: true,
    data: user,
  });
}

/**
 * GET /api/users (admin only)
 */
export async function getAllUsers(req: Request, res: Response): Promise<void> {
  const users = await authService.getAllUsers();

  res.json({
    success: true,
    data: users,
  });
}
