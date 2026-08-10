import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/database';
import { env } from '../config/environment';
import { AuthenticationError, NotFoundError } from '../utils/errors';
import { User, UserWithPassword, LoginResponse } from '../types/user.types';

/**
 * Authenticate user with email and password.
 * Returns JWT token and user info.
 */
export async function login(email: string, password: string): Promise<LoginResponse> {
  // Find user by email
  const result = await query(
    'SELECT id, name, email, password_hash, role, created_at, updated_at FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    throw new AuthenticationError('Invalid email or password');
  }

  const user: UserWithPassword = result.rows[0];

  // Compare password
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Generate JWT
  const token = jwt.sign(
    { id: user.id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  // Return token and user (without password_hash)
  const { password_hash, ...userWithoutPassword } = user;
  return {
    token,
    user: userWithoutPassword,
  };
}

/**
 * Get current user by ID (from JWT).
 */
export async function getMe(userId: string): Promise<User> {
  const result = await query(
    'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('User not found');
  }

  return result.rows[0];
}

/**
 * Get all users (admin only).
 */
export async function getAllUsers(): Promise<User[]> {
  const result = await query(
    'SELECT id, name, email, role, created_at, updated_at FROM users ORDER BY created_at DESC'
  );
  return result.rows;
}
