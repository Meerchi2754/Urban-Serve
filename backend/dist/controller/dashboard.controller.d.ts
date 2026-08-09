import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Get Consumer Dashboard Data
 * GET /api/v1/dashboard/consumer
 * @access Private (CONSUMER only)
 */
export declare const getConsumerDashboard: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get Provider Dashboard Data
 * GET /api/v1/dashboard/provider
 * @access Private (PROVIDER only)
 */
export declare const getProviderDashboard: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get Sub-Admin Dashboard Data
 * GET /api/v1/dashboard/subadmin
 * @access Private (SUB_ADMIN only)
 */
export declare const getSubAdminDashboard: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get Admin Dashboard Data
 * GET /api/v1/dashboard/admin
 * @access Private (ADMIN only)
 */
export declare const getAdminDashboard: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=dashboard.controller.d.ts.map