import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Register new user (Consumer or Provider)
 * POST /api/auth/register
 */
export declare const register: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Login user (all roles)
 * POST /api/auth/login
 */
export declare const login: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Logout user
 * POST /api/auth/logout
 */
export declare const logout: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get current user profile
 * GET /api/auth/me
 */
export declare const getMe: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update user profile
 * PATCH /api/auth/profile
 */
export declare const updateProfile: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Change password
 * POST /api/auth/change-password
 */
export declare const changeUserPassword: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Request password reset
 * POST /api/auth/forgot-password
 */
export declare const forgotPassword: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Refresh access token
 * POST /api/auth/refresh
 */
export declare const refreshToken: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=auth.controller.d.ts.map