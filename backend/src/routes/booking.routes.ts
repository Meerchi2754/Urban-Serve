import { Router } from 'express';
import { protect } from '../middleware/middleware';
import {
  createNewBooking,
  getBooking,
  getAllBookings,
  cancelBookingRequest,
  acceptBooking,
  rejectBooking,
  getUpcoming,
  getRecent,
  getProviderBookings,
  startBooking,
  completeBooking,
  getProviderSchedule,
  getBusySlotsForConsumer,
  applyLoyaltyPoints,
  cancelBookingByProvider,
} from '../controller/booking.controller';

const router = Router();

/**
 * Booking Routes
 * All routes require authentication
 */

// Consumer actions
router.get('/busy-slots', protect, getBusySlotsForConsumer);
router.post('/', protect, createNewBooking);
router.get('/', protect, getAllBookings); // Get all bookings with filters
router.get('/upcoming', protect, getUpcoming); // Must be before /:id
router.get('/recent', protect, getRecent); // Must be before /:id
router.get('/:id', protect, getBooking);
router.post('/:id/cancel', protect, cancelBookingRequest);
router.post('/:id/apply-loyalty', protect, applyLoyaltyPoints);

// Provider actions
router.get('/provider/schedule', protect, getProviderSchedule); // Get provider schedule calendar
router.get('/provider/all', protect, getProviderBookings); // Get all provider bookings
router.post('/:id/accept', protect, acceptBooking);
router.post('/:id/reject', protect, rejectBooking);
router.post('/:id/start', protect, startBooking);
router.post('/:id/complete', protect, completeBooking);
router.post('/:id/provider-cancel', protect, cancelBookingByProvider);

export default router;
