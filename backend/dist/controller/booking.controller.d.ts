import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Create new booking
 * POST /api/v1/bookings
 * @access Private (CONSUMER only)
 */
export declare const createNewBooking: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get booking by ID
 * GET /api/v1/bookings/:id
 * @access Private (CONSUMER, PROVIDER, ADMIN)
 */
export declare const getBooking: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Cancel booking
 * POST /api/v1/bookings/:id/cancel
 * @access Private (CONSUMER only)
 */
export declare const cancelBookingRequest: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Accept booking request
 * POST /api/v1/bookings/:id/accept
 * @access Private (PROVIDER only)
 */
export declare const acceptBooking: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Reject booking request
 * POST /api/v1/bookings/:id/reject
 * @access Private (PROVIDER only)
 */
export declare const rejectBooking: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get all bookings for consumer with filters
 * GET /api/v1/bookings
 * @access Private (CONSUMER only)
 */
export declare const getAllBookings: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get upcoming bookings
 * GET /api/v1/bookings/upcoming
 * @access Private (CONSUMER only)
 */
export declare const getUpcoming: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get recent bookings
 * GET /api/v1/bookings/recent
 * @access Private (CONSUMER only)
 */
export declare const getRecent: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get all bookings for provider with filters
 * GET /api/v1/bookings/provider
 * @access Private (PROVIDER only)
 */
export declare const getProviderBookings: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update booking status to IN_PROGRESS
 * POST /api/v1/bookings/:id/start
 * @access Private (PROVIDER only)
 */
export declare const startBooking: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update booking status to COMPLETED
 * POST /api/v1/bookings/:id/complete
 * @access Private (PROVIDER only)
 */
export declare const completeBooking: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Cancel booking by provider
 * POST /api/v1/bookings/:id/provider-cancel
 * @access Private (PROVIDER only)
 */
export declare const cancelBookingByProvider: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get provider schedule calendar data
 * GET /api/v1/bookings/provider/schedule
 * @access Private (PROVIDER only)
 */
export declare const getProviderSchedule: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get busy slots for a service on a specific date (Consumer use)
 * GET /api/v1/bookings/busy-slots
 */
export declare const getBusySlotsForConsumer: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Apply loyalty points to an existing unpaid booking
 * POST /api/v1/bookings/:id/apply-loyalty
 * @access Private (CONSUMER only)
 */
export declare const applyLoyaltyPoints: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=booking.controller.d.ts.map