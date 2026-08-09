"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const booking_controller_1 = require("../controller/booking.controller");
const router = (0, express_1.Router)();
/**
 * Booking Routes
 * All routes require authentication
 */
// Consumer actions
router.get('/busy-slots', middleware_1.protect, booking_controller_1.getBusySlotsForConsumer);
router.post('/', middleware_1.protect, booking_controller_1.createNewBooking);
router.get('/', middleware_1.protect, booking_controller_1.getAllBookings); // Get all bookings with filters
router.get('/upcoming', middleware_1.protect, booking_controller_1.getUpcoming); // Must be before /:id
router.get('/recent', middleware_1.protect, booking_controller_1.getRecent); // Must be before /:id
router.get('/:id', middleware_1.protect, booking_controller_1.getBooking);
router.post('/:id/cancel', middleware_1.protect, booking_controller_1.cancelBookingRequest);
router.post('/:id/apply-loyalty', middleware_1.protect, booking_controller_1.applyLoyaltyPoints);
// Provider actions
router.get('/provider/schedule', middleware_1.protect, booking_controller_1.getProviderSchedule); // Get provider schedule calendar
router.get('/provider/all', middleware_1.protect, booking_controller_1.getProviderBookings); // Get all provider bookings
router.post('/:id/accept', middleware_1.protect, booking_controller_1.acceptBooking);
router.post('/:id/reject', middleware_1.protect, booking_controller_1.rejectBooking);
router.post('/:id/start', middleware_1.protect, booking_controller_1.startBooking);
router.post('/:id/complete', middleware_1.protect, booking_controller_1.completeBooking);
router.post('/:id/provider-cancel', middleware_1.protect, booking_controller_1.cancelBookingByProvider);
exports.default = router;
//# sourceMappingURL=booking.routes.js.map