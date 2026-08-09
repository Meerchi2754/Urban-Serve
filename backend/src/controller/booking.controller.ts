import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import {
  createBooking,
  getBookingById,
  cancelBooking,
  acceptBookingRequest,
  rejectBookingRequest,
  getUpcomingBookings,
  getRecentBookings,
  getBusySlots,
  applyLoyaltyToBooking,
} from '../services/booking.services';
import prisma from '../config/prisma';
import { z } from 'zod';
import { createBookingSchema } from '../utils/validation.util';

/**
 * Create new booking
 * POST /api/v1/bookings
 * @access Private (CONSUMER only)
 */
export const createNewBooking = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const validatedData = createBookingSchema.parse(req.body);

    const booking = await createBooking({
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
  } catch (error: any) {
    console.error('Create booking error:', error);
    
    if (error instanceof z.ZodError) {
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
};

/**
 * Get booking by ID
 * GET /api/v1/bookings/:id
 * @access Private (CONSUMER, PROVIDER, ADMIN)
 */
export const getBooking = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const booking = await getBookingById(bookingId, req.user.userId, req.user.role);

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error: any) {
    console.error('Get booking error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch booking',
    });
  }
};

/**
 * Cancel booking
 * POST /api/v1/bookings/:id/cancel
 * @access Private (CONSUMER only)
 */
export const cancelBookingRequest = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const updatedBooking = await cancelBooking(bookingId, req.user.userId, reason);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: updatedBooking,
    });
  } catch (error: any) {
    console.error('Cancel booking error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to cancel booking',
    });
  }
};

/**
 * Accept booking request
 * POST /api/v1/bookings/:id/accept
 * @access Private (PROVIDER only)
 */
export const acceptBooking = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const updatedBooking = await acceptBookingRequest(bookingId, provider.id);

    res.status(200).json({
      success: true,
      message: 'Booking accepted successfully',
      data: updatedBooking,
    });
  } catch (error: any) {
    console.error('Accept booking error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to accept booking',
    });
  }
};

/**
 * Reject booking request
 * POST /api/v1/bookings/:id/reject
 * @access Private (PROVIDER only)
 */
export const rejectBooking = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const updatedBooking = await rejectBookingRequest(bookingId, provider.id, reason);

    res.status(200).json({
      success: true,
      message: 'Booking rejected successfully',
      data: updatedBooking,
    });
  } catch (error: any) {
    console.error('Reject booking error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to reject booking',
    });
  }
};

/**
 * Get all bookings for consumer with filters
 * GET /api/v1/bookings
 * @access Private (CONSUMER only)
 */
export const getAllBookings = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {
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
      } else if (status === 'completed') {
        where.status = 'COMPLETED';
      } else if (status === 'cancelled') {
        where.status = {
          in: ['CANCELLED', 'REJECTED'],
        };
      }
    }

    // Fetch bookings
    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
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
      prisma.booking.count({ where }),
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
  } catch (error: any) {
    console.error('Get all bookings error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch bookings',
    });
  }
};

/**
 * Get upcoming bookings
 * GET /api/v1/bookings/upcoming
 * @access Private (CONSUMER only)
 */
export const getUpcoming = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;

    const bookings = await getUpcomingBookings(req.user.userId, limit);

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error: any) {
    console.error('Get upcoming bookings error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch upcoming bookings',
    });
  }
};

/**
 * Get recent bookings
 * GET /api/v1/bookings/recent
 * @access Private (CONSUMER only)
 */
export const getRecent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;

    const bookings = await getRecentBookings(req.user.userId, limit);

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error: any) {
    console.error('Get recent bookings error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch recent bookings',
    });
  }
};

/**
 * Get all bookings for provider with filters
 * GET /api/v1/bookings/provider
 * @access Private (PROVIDER only)
 */
export const getProviderBookings = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const provider = await prisma.provider.findUnique({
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
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {
      providerId: provider.id,
    };

    if (status && status !== 'all') {
      if (status === 'pending') {
        where.status = 'PENDING';
      } else if (status === 'approved') {
        where.status = 'APPROVED';
      } else if (status === 'accepted') {
        where.status = 'ACCEPTED';
      } else if (status === 'in-progress') {
        where.status = 'IN_PROGRESS';
      } else if (status === 'completed') {
        where.status = 'COMPLETED';
      } else if (status === 'cancelled') {
        where.status = {
          in: ['CANCELLED', 'REJECTED'],
        };
      }
    }

    // Fetch bookings
    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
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
      prisma.booking.count({ where }),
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
  } catch (error: any) {
    console.error('Get provider bookings error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch bookings',
    });
  }
};

/**
 * Update booking status to IN_PROGRESS
 * POST /api/v1/bookings/:id/start
 * @access Private (PROVIDER only)
 */
export const startBooking = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const provider = await prisma.provider.findUnique({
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
    const booking = await prisma.booking.findFirst({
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
    const updatedBooking = await prisma.booking.update({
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
  } catch (error: any) {
    console.error('Start booking error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to start booking',
    });
  }
};

/**
 * Update booking status to COMPLETED
 * POST /api/v1/bookings/:id/complete
 * @access Private (PROVIDER only)
 */
export const completeBooking = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const provider = await prisma.provider.findUnique({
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
    const booking = await prisma.booking.findFirst({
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
    const updatedBooking = await prisma.booking.update({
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
  } catch (error: any) {
    console.error('Complete booking error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to complete booking',
    });
  }
};

/**
 * Cancel booking by provider
 * POST /api/v1/bookings/:id/provider-cancel
 * @access Private (PROVIDER only)
 */
export const cancelBookingByProvider = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const { cancelBookingByProvider } = await import('../services/booking.services');
    const updatedBooking = await cancelBookingByProvider(bookingId, provider.id, reason);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: updatedBooking,
    });
  } catch (error: any) {
    console.error('Cancel booking by provider error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to cancel booking',
    });
  }
};

/**
 * Get provider schedule calendar data
 * GET /api/v1/bookings/provider/schedule
 * @access Private (PROVIDER only)
 */
export const getProviderSchedule = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const provider = await prisma.provider.findUnique({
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
    const targetMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
    const targetYear = year ? parseInt(year as string) : currentDate.getFullYear();

    // Calculate start and end dates for the month
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    // Fetch all bookings for the provider in the specified month
    const bookings = await prisma.booking.findMany({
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
  } catch (error: any) {
    console.error('Get provider schedule error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch schedule',
    });
  }
};

/**
 * Get busy slots for a service on a specific date (Consumer use)
 * GET /api/v1/bookings/busy-slots
 */
export const getBusySlotsForConsumer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { serviceId, date } = req.query;

    if (!serviceId || !date) {
      res.status(400).json({
        success: false,
        message: 'serviceId and date are required',
      });
      return;
    }

    const busySlots = await getBusySlots(Number(serviceId), date as string);

    res.status(200).json({
      success: true,
      data: busySlots,
    });
  } catch (error: any) {
    console.error('Get busy slots error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch busy slots',
    });
  }
};

/**
 * Apply loyalty points to an existing unpaid booking
 * POST /api/v1/bookings/:id/apply-loyalty
 * @access Private (CONSUMER only)
 */
export const applyLoyaltyPoints = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const updatedBooking = await applyLoyaltyToBooking(
      bookingId,
      req.user.userId,
      Number(loyaltyPointsToRedeem)
    );

    res.status(200).json({
      success: true,
      message: loyaltyPointsToRedeem > 0 ? 'Loyalty points applied successfully' : 'Loyalty points removed',
      data: updatedBooking,
    });
  } catch (error: any) {
    console.error('Apply loyalty points error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to apply loyalty points',
    });
  }
};
