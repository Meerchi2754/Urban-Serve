import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Get all providers with filters
 * GET /api/v1/admin/providers
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const getProviders: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get provider details
 * GET /api/v1/admin/providers/:id
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const getProvider: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update provider status (activate/deactivate)
 * PATCH /api/v1/admin/providers/:id/status
 * @access Private (ADMIN)
 */
export declare const updateProvider: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get flagged providers
 * GET /api/v1/admin/providers/flagged
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const getFlagged: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Resolve flagged provider
 * POST /api/v1/admin/providers/:id/resolve
 * @access Private (ADMIN)
 */
export declare const resolveFlagged: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get all services with filters
 * GET /api/v1/admin/services
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const getServices: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Approve service
 * POST /api/v1/admin/services/:id/approve
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const approveServiceController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Reject service
 * POST /api/v1/admin/services/:id/reject
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const rejectServiceController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get all bookings
 * GET /api/v1/admin/bookings
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const getBookings: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get all users
 * GET /api/v1/admin/users
 * @access Private (ADMIN)
 */
export declare const getUsers: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update user status
 * PATCH /api/v1/admin/users/:id/status
 * @access Private (ADMIN)
 */
export declare const updateUser: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get system statistics
 * GET /api/v1/admin/stats
 * @access Private (ADMIN)
 */
export declare const getStats: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get disputes list
 * GET /api/v1/admin/disputes
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const getDisputes: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Resolve dispute
 * POST /api/v1/admin/disputes/:id/resolve
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const resolveDisputeController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Toggle service visibility (active/inactive)
 * PATCH /api/v1/admin/services/:id/toggle-visibility
 * @access Private (ADMIN, SUB_ADMIN)
 */
export declare const toggleServiceVisibilityController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Refund a booking
 * POST /api/v1/admin/bookings/:id/refund
 * @access Private (ADMIN)
 */
export declare const refundBookingController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Flag a booking as disputed
 * PATCH /api/v1/admin/bookings/:id/flag-dispute
 * @access Private (ADMIN)
 */
export declare const flagDisputeController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * GET /api/v1/admin/users/:id/detail
 */
export declare const getUserDetailController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * PATCH /api/v1/admin/users/:id/toggle
 */
export declare const toggleUserController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * DELETE /api/v1/admin/users/:id  (soft delete — sets isActive = false)
 */
export declare const deleteUserController: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getCommissionUI: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateCommissionRates: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getCommissionRates: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getCommissionHistory: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=admin.controller.d.ts.map