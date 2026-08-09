"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyLoyaltyPoints = exports.getBusySlotsForConsumer = exports.getProviderSchedule = exports.cancelBookingByProvider = exports.completeBooking = exports.startBooking = exports.getProviderBookings = exports.getRecent = exports.getUpcoming = exports.getAllBookings = exports.rejectBooking = exports.acceptBooking = exports.cancelBookingRequest = exports.getBooking = exports.createNewBooking = void 0;
const booking_services_1 = require("../services/booking.services");
const prisma_1 = __importDefault(require("../config/prisma"));
const zod_1 = require("zod");
const validation_util_1 = require("../utils/validation.util");
/**
 * Create new booking
 * POST /api/v1/bookings
 * @access Private (CONSUMER only)
 */
const createNewBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'CONSUMER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Consumer role required.',
            });
            return;
        }
        // Validate request body
        const validatedData = validation_util_1.createBookingSchema.parse(req.body);
        const booking = yield (0, booking_services_1.createBooking)({
            consumerId: req.user.userId,
            serviceId: validatedData.serviceId,
            scheduledDate: new Date(validatedData.scheduledDate),
            scheduledTime: validatedData.scheduledTime,
            smartBriefData: validatedData.smartBriefData,
            loyaltyPointsToRedeem: validatedData.loyaltyPointsUsed || 0,
        });
        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: booking,
        });
    }
    catch (error) {
        console.error('Create booking error:', error);
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            });
            return;
        }
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to create booking',
        });
    }
});
exports.createNewBooking = createNewBooking;
/**
 * Get booking by ID
 * GET /api/v1/bookings/:id
 * @access Private (CONSUMER, PROVIDER, ADMIN)
 */
const getBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        const booking = yield (0, booking_services_1.getBookingById)(bookingId, req.user.userId, req.user.role);
        res.status(200).json({
            success: true,
            data: booking,
        });
    }
    catch (error) {
        console.error('Get booking error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to fetch booking',
        });
    }
});
exports.getBooking = getBooking;
/**
 * Cancel booking
 * POST /api/v1/bookings/:id/cancel
 * @access Private (CONSUMER only)
 */
const cancelBookingRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'CONSUMER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Consumer role required.',
            });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        const { reason } = req.body;
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        if (!reason || reason.trim().length === 0) {
            res.status(400).json({
                success: false,
                message: 'Cancellation reason is required',
            });
            return;
        }
        const updatedBooking = yield (0, booking_services_1.cancelBooking)(bookingId, req.user.userId, reason);
        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: updatedBooking,
        });
    }
    catch (error) {
        console.error('Cancel booking error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to cancel booking',
        });
    }
});
exports.cancelBookingRequest = cancelBookingRequest;
/**
 * Accept booking request
 * POST /api/v1/bookings/:id/accept
 * @access Private (PROVIDER only)
 */
const acceptBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const updatedBooking = yield (0, booking_services_1.acceptBookingRequest)(bookingId, provider.id);
        res.status(200).json({
            success: true,
            message: 'Booking accepted successfully',
            data: updatedBooking,
        });
    }
    catch (error) {
        console.error('Accept booking error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to accept booking',
        });
    }
});
exports.acceptBooking = acceptBooking;
/**
 * Reject booking request
 * POST /api/v1/bookings/:id/reject
 * @access Private (PROVIDER only)
 */
const rejectBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        const { reason } = req.body;
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        if (!reason || reason.trim().length === 0) {
            res.status(400).json({
                success: false,
                message: 'Rejection reason is required',
            });
            return;
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const updatedBooking = yield (0, booking_services_1.rejectBookingRequest)(bookingId, provider.id, reason);
        res.status(200).json({
            success: true,
            message: 'Booking rejected successfully',
            data: updatedBooking,
        });
    }
    catch (error) {
        console.error('Reject booking error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to reject booking',
        });
    }
});
exports.rejectBooking = rejectBooking;
/**
 * Get all bookings for consumer with filters
 * GET /api/v1/bookings
 * @access Private (CONSUMER only)
 */
const getAllBookings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'CONSUMER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Consumer role required.',
            });
            return;
        }
        const { status, page = '1', limit = '10' } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Build where clause
        const where = {
            consumerId: req.user.userId,
        };
        if (status && status !== 'all') {
            if (status === 'upcoming') {
                where.status = {
                    in: ['PENDING', 'APPROVED', 'ACCEPTED'],
                };
                where.scheduledDate = {
                    gte: new Date(),
                };
            }
            else if (status === 'completed') {
                where.status = 'COMPLETED';
            }
            else if (status === 'cancelled') {
                where.status = {
                    in: ['CANCELLED', 'REJECTED'],
                };
            }
        }
        // Fetch bookings
        const [bookings, total] = yield Promise.all([
            prisma_1.default.booking.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: {
                    createdAt: 'desc',
                },
                include: {
                    service: {
                        select: {
                            id: true,
                            title: true,
                            basePrice: true,
                            images: true,
                            category: {
                                select: {
                                    name: true,
                                },
                            },
                        },
                    },
                    provider: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    phoneNumber: true,
                                },
                            },
                        },
                    },
                    qualityAudit: {
                        select: {
                            id: true,
                            overallRating: true,
                            verdict: true,
                        },
                    },
                },
            }),
            prisma_1.default.booking.count({ where }),
        ]);
        res.status(200).json({
            success: true,
            data: {
                bookings,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    totalPages: Math.ceil(total / limitNum),
                },
            },
        });
    }
    catch (error) {
        console.error('Get all bookings error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch bookings',
        });
    }
});
exports.getAllBookings = getAllBookings;
/**
 * Get upcoming bookings
 * GET /api/v1/bookings/upcoming
 * @access Private (CONSUMER only)
 */
const getUpcoming = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
        const bookings = yield (0, booking_services_1.getUpcomingBookings)(req.user.userId, limit);
        res.status(200).json({
            success: true,
            data: bookings,
        });
    }
    catch (error) {
        console.error('Get upcoming bookings error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch upcoming bookings',
        });
    }
});
exports.getUpcoming = getUpcoming;
/**
 * Get recent bookings
 * GET /api/v1/bookings/recent
 * @access Private (CONSUMER only)
 */
const getRecent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
        const bookings = yield (0, booking_services_1.getRecentBookings)(req.user.userId, limit);
        res.status(200).json({
            success: true,
            data: bookings,
        });
    }
    catch (error) {
        console.error('Get recent bookings error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch recent bookings',
        });
    }
});
exports.getRecent = getRecent;
/**
 * Get all bookings for provider with filters
 * GET /api/v1/bookings/provider
 * @access Private (PROVIDER only)
 */
const getProviderBookings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const { status, page = '1', limit = '10' } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Build where clause
        const where = {
            providerId: provider.id,
        };
        if (status && status !== 'all') {
            if (status === 'pending') {
                where.status = 'PENDING';
            }
            else if (status === 'approved') {
                where.status = 'APPROVED';
            }
            else if (status === 'accepted') {
                where.status = 'ACCEPTED';
            }
            else if (status === 'in-progress') {
                where.status = 'IN_PROGRESS';
            }
            else if (status === 'completed') {
                where.status = 'COMPLETED';
            }
            else if (status === 'cancelled') {
                where.status = {
                    in: ['CANCELLED', 'REJECTED'],
                };
            }
        }
        // Fetch bookings
        const [bookings, total] = yield Promise.all([
            prisma_1.default.booking.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: {
                    createdAt: 'desc',
                },
                include: {
                    service: {
                        select: {
                            id: true,
                            title: true,
                            basePrice: true,
                            images: true,
                            category: {
                                select: {
                                    name: true,
                                },
                            },
                        },
                    },
                    consumer: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phoneNumber: true,
                            city: true,
                        },
                    },
                    qualityAudit: {
                        select: {
                            id: true,
                            overallRating: true,
                            verdict: true,
                            review: true,
                        },
                    },
                },
            }),
            prisma_1.default.booking.count({ where }),
        ]);
        res.status(200).json({
            success: true,
            data: {
                bookings,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    totalPages: Math.ceil(total / limitNum),
                },
            },
        });
    }
    catch (error) {
        console.error('Get provider bookings error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch bookings',
        });
    }
});
exports.getProviderBookings = getProviderBookings;
/**
 * Update booking status to IN_PROGRESS
 * POST /api/v1/bookings/:id/start
 * @access Private (PROVIDER only)
 */
const startBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        // Verify booking belongs to provider and is ACCEPTED (paid)
        const booking = yield prisma_1.default.booking.findFirst({
            where: {
                id: bookingId,
                providerId: provider.id,
                status: 'ACCEPTED',
                paymentStatus: 'PAID',
            },
        });
        if (!booking) {
            res.status(404).json({
                success: false,
                message: 'Booking not found or cannot be started',
            });
            return;
        }
        // Update status to IN_PROGRESS
        const updatedBooking = yield prisma_1.default.booking.update({
            where: { id: bookingId },
            data: { status: 'IN_PROGRESS' },
            include: {
                service: true,
                consumer: true,
            },
        });
        res.status(200).json({
            success: true,
            message: 'Booking started successfully',
            data: updatedBooking,
        });
    }
    catch (error) {
        console.error('Start booking error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to start booking',
        });
    }
});
exports.startBooking = startBooking;
/**
 * Update booking status to COMPLETED
 * POST /api/v1/bookings/:id/complete
 * @access Private (PROVIDER only)
 */
const completeBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        // Verify booking belongs to provider and is IN_PROGRESS
        const booking = yield prisma_1.default.booking.findFirst({
            where: {
                id: bookingId,
                providerId: provider.id,
                status: 'IN_PROGRESS',
            },
        });
        if (!booking) {
            res.status(404).json({
                success: false,
                message: 'Booking not found or cannot be completed',
            });
            return;
        }
        // Update status to COMPLETED
        const updatedBooking = yield prisma_1.default.booking.update({
            where: { id: bookingId },
            data: { status: 'COMPLETED' },
            include: {
                service: true,
                consumer: true,
            },
        });
        res.status(200).json({
            success: true,
            message: 'Booking completed successfully',
            data: updatedBooking,
        });
    }
    catch (error) {
        console.error('Complete booking error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to complete booking',
        });
    }
});
exports.completeBooking = completeBooking;
/**
 * Cancel booking by provider
 * POST /api/v1/bookings/:id/provider-cancel
 * @access Private (PROVIDER only)
 */
const cancelBookingByProvider = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        const { reason } = req.body;
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        if (!reason || reason.trim().length === 0) {
            res.status(400).json({
                success: false,
                message: 'Cancellation reason is required',
            });
            return;
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const { cancelBookingByProvider } = yield Promise.resolve().then(() => __importStar(require('../services/booking.services')));
        const updatedBooking = yield cancelBookingByProvider(bookingId, provider.id, reason);
        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: updatedBooking,
        });
    }
    catch (error) {
        console.error('Cancel booking by provider error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to cancel booking',
        });
    }
});
exports.cancelBookingByProvider = cancelBookingByProvider;
/**
 * Get provider schedule calendar data
 * GET /api/v1/bookings/provider/schedule
 * @access Private (PROVIDER only)
 */
const getProviderSchedule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const { month, year } = req.query;
        const currentDate = new Date();
        const targetMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
        const targetYear = year ? parseInt(year) : currentDate.getFullYear();
        // Calculate start and end dates for the month
        const startDate = new Date(targetYear, targetMonth - 1, 1);
        const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);
        // Fetch all bookings for the provider in the specified month
        const bookings = yield prisma_1.default.booking.findMany({
            where: {
                providerId: provider.id,
                scheduledDate: {
                    gte: startDate,
                    lte: endDate,
                },
                status: {
                    in: ['PENDING', 'APPROVED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED'],
                },
            },
            orderBy: {
                scheduledDate: 'asc',
            },
            include: {
                service: {
                    select: {
                        id: true,
                        title: true,
                        basePrice: true,
                        category: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
                consumer: {
                    select: {
                        id: true,
                        name: true,
                        phoneNumber: true,
                        city: true,
                    },
                },
            },
        });
        // Format bookings for calendar
        const calendarEvents = bookings.map((booking) => ({
            id: booking.id,
            title: booking.service.title,
            start: booking.scheduledDate,
            time: booking.scheduledTime,
            status: booking.status,
            consumer: booking.consumer.name,
            consumerPhone: booking.consumer.phoneNumber,
            location: booking.consumer.city,
            amount: booking.totalAmount,
            category: booking.service.category.name,
        }));
        // Calculate stats for the month
        const stats = {
            total: bookings.length,
            pending: bookings.filter((b) => b.status === 'PENDING').length,
            approved: bookings.filter((b) => b.status === 'APPROVED').length,
            accepted: bookings.filter((b) => b.status === 'ACCEPTED').length,
            inProgress: bookings.filter((b) => b.status === 'IN_PROGRESS').length,
            completed: bookings.filter((b) => b.status === 'COMPLETED').length,
            totalRevenue: bookings
                .filter((b) => b.status === 'COMPLETED')
                .reduce((sum, b) => sum + b.totalAmount, 0),
        };
        res.status(200).json({
            success: true,
            data: {
                events: calendarEvents,
                stats,
                month: targetMonth,
                year: targetYear,
            },
        });
    }
    catch (error) {
        console.error('Get provider schedule error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch schedule',
        });
    }
});
exports.getProviderSchedule = getProviderSchedule;
/**
 * Get busy slots for a service on a specific date (Consumer use)
 * GET /api/v1/bookings/busy-slots
 */
const getBusySlotsForConsumer = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { serviceId, date } = req.query;
        if (!serviceId || !date) {
            res.status(400).json({
                success: false,
                message: 'serviceId and date are required',
            });
            return;
        }
        const busySlots = yield (0, booking_services_1.getBusySlots)(Number(serviceId), date);
        res.status(200).json({
            success: true,
            data: busySlots,
        });
    }
    catch (error) {
        console.error('Get busy slots error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to fetch busy slots',
        });
    }
});
exports.getBusySlotsForConsumer = getBusySlotsForConsumer;
/**
 * Apply loyalty points to an existing unpaid booking
 * POST /api/v1/bookings/:id/apply-loyalty
 * @access Private (CONSUMER only)
 */
const applyLoyaltyPoints = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        if (req.user.role !== 'CONSUMER') {
            res.status(403).json({ success: false, message: 'Access denied. Consumer role required.' });
            return;
        }
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const bookingId = parseInt(idParam || '0');
        const { loyaltyPointsToRedeem } = req.body;
        if (isNaN(bookingId) || bookingId === 0) {
            res.status(400).json({ success: false, message: 'Invalid booking ID' });
            return;
        }
        if (loyaltyPointsToRedeem === undefined || loyaltyPointsToRedeem === null) {
            res.status(400).json({ success: false, message: 'loyaltyPointsToRedeem is required' });
            return;
        }
        const updatedBooking = yield (0, booking_services_1.applyLoyaltyToBooking)(bookingId, req.user.userId, Number(loyaltyPointsToRedeem));
        res.status(200).json({
            success: true,
            message: loyaltyPointsToRedeem > 0 ? 'Loyalty points applied successfully' : 'Loyalty points removed',
            data: updatedBooking,
        });
    }
    catch (error) {
        console.error('Apply loyalty points error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to apply loyalty points',
        });
    }
});
exports.applyLoyaltyPoints = applyLoyaltyPoints;
//# sourceMappingURL=booking.controller.js.map