import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Get revenue trend
 * GET /api/v1/analytics/revenue
 * @access Private (ADMIN only)
 */
export declare const getRevenue: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get bookings trend
 * GET /api/v1/analytics/bookings
 * @access Private (ADMIN only)
 */
export declare const getBookings: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get top services
 * GET /api/v1/analytics/top-services
 * @access Private (ADMIN only)
 */
export declare const getTopServicesAnalytics: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get top providers
 * GET /api/v1/analytics/top-providers
 * @access Private (ADMIN only)
 */
export declare const getTopProvidersAnalytics: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get recent alerts
 * GET /api/v1/alerts/recent
 * @access Private (ADMIN only)
 */
export declare const getAlerts: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAdminRevenueAnalytics: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAdminUserAnalytics: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAdminBookingAnalytics: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAdminQualityAnalytics: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAdminTopPerformers: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=analytics.controller.d.ts.map