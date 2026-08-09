import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Get earnings summary
 * GET /api/v1/earnings/summary
 * @access Private (PROVIDER only)
 */
export declare const getSummary: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get earnings breakdown
 * GET /api/v1/earnings/breakdown
 * @access Private (PROVIDER only)
 */
export declare const getBreakdown: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get monthly earnings chart data
 * GET /api/v1/earnings/monthly
 * @access Private (PROVIDER only)
 */
export declare const getMonthly: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Request withdrawal
 * POST /api/v1/earnings/withdraw
 * @access Private (PROVIDER only)
 */
export declare const withdraw: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get withdrawal history
 * GET /api/v1/earnings/withdrawals
 * @access Private (PROVIDER only)
 */
export declare const getWithdrawals: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update bank account
 * PATCH /api/v1/earnings/bank-account
 * @access Private (PROVIDER only)
 */
export declare const updateBank: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=earnings.controller.d.ts.map