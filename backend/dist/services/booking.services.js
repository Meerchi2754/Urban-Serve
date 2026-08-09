"use strict";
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
exports.getRecentBookings = exports.cancelBookingByProvider = exports.getUpcomingBookings = exports.rejectBookingRequest = exports.acceptBookingRequest = exports.cancelBooking = exports.getBookingById = exports.getBusySlots = exports.applyLoyaltyToBooking = exports.createBooking = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const email_util_1 = require("../utils/email.util");
/**
 * Create a new booking with optional loyalty points redemption
 */
const createBooking = (bookingData) => __awaiter(void 0, void 0, void 0, function* () {
    const loyaltyPointsToRedeem = bookingData.loyaltyPointsToRedeem || 0;
    // --- Validate loyalty points input ---
    if (loyaltyPointsToRedeem < 0) {
        throw new Error('Loyalty points to redeem cannot be negative');
    }
    if (!Number.isInteger(loyaltyPointsToRedeem)) {
        throw new Error('Loyalty points must be a whole number');
    }
    // Fetch service details to get provider and calculate price
    const service = yield prisma_1.default.service.findUnique({
        where: { id: bookingData.serviceId },
        include: {
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
            },
            category: {
                select: {
                    name: true,
                },
            },
        },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    if (!service.isActive || !service.isApproved) {
        throw new Error('Service is not available for booking');
    }
    // Check if the slot is already booked
    const busySlots = yield (0, exports.getBusySlots)(bookingData.serviceId, bookingData.scheduledDate.toISOString().split('T')[0]);
    if (busySlots.includes(bookingData.scheduledTime)) {
        throw new Error('This time slot is no longer available. Please select a different time.');
    }
    // Calculate total amount based on Smart Brief data (original service price)
    const totalAmount = calculateBookingAmount(service.basePrice, bookingData.smartBriefData);
    // --- Loyalty Points Validation & Calculation ---
    let loyaltyDiscountAmount = 0;
    let finalPayableAmount = totalAmount;
    let walletId = null;
    if (loyaltyPointsToRedeem > 0) {
        // Fetch the user's loyalty wallet
        const wallet = yield prisma_1.default.loyaltyWallet.findUnique({
            where: { consumerId: bookingData.consumerId },
        });
        if (!wallet) {
            throw new Error('Loyalty wallet not found. You need to earn points before redeeming.');
        }
        // Validate: points requested <= wallet balance
        if (loyaltyPointsToRedeem > wallet.pointsBalance) {
            throw new Error(`Insufficient loyalty points. You have ${wallet.pointsBalance} points but tried to redeem ${loyaltyPointsToRedeem}.`);
        }
        // Calculate discount: 10 points = ₹1
        loyaltyDiscountAmount = Math.round((loyaltyPointsToRedeem / 10) * 100) / 100;
        // Validate: discount cannot exceed total booking amount
        if (loyaltyDiscountAmount > totalAmount) {
            const maxPoints = Math.floor(totalAmount * 10);
            throw new Error(`Discount from loyalty points (₹${loyaltyDiscountAmount}) exceeds booking amount (₹${totalAmount}). Maximum redeemable points: ${maxPoints}.`);
        }
        finalPayableAmount = Math.round((totalAmount - loyaltyDiscountAmount) * 100) / 100;
        walletId = wallet.id;
    }
    // --- Create booking (no loyalty points deduction yet) ---
    const booking = yield prisma_1.default.booking.create({
        data: {
            consumerId: bookingData.consumerId,
            serviceId: bookingData.serviceId,
            providerId: service.providerId,
            scheduledDate: bookingData.scheduledDate,
            scheduledTime: bookingData.scheduledTime,
            totalAmount,
            loyaltyDiscountAmount,
            finalPayableAmount,
            loyaltyPointsUsed: loyaltyPointsToRedeem,
            smartBriefData: bookingData.smartBriefData,
            status: 'PENDING',
            paymentStatus: 'PENDING',
        },
        include: {
            consumer: {
                select: {
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                    basePrice: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });
    return booking;
});
exports.createBooking = createBooking;
/**
 * Apply or update loyalty points on an existing unpaid booking
 * Called from the booking confirmation page before payment
 * NEW FLOW: Can only be applied when booking is APPROVED by provider
 */
const applyLoyaltyToBooking = (bookingId, consumerId, loyaltyPointsToRedeem) => __awaiter(void 0, void 0, void 0, function* () {
    // Validate input
    if (loyaltyPointsToRedeem < 0) {
        throw new Error('Loyalty points cannot be negative');
    }
    if (!Number.isInteger(loyaltyPointsToRedeem)) {
        throw new Error('Loyalty points must be a whole number');
    }
    // Fetch the booking
    const booking = yield prisma_1.default.booking.findUnique({
        where: { id: bookingId },
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.consumerId !== consumerId) {
        throw new Error('Unauthorized: This booking does not belong to you');
    }
    if (booking.paymentStatus === 'PAID') {
        throw new Error('Cannot modify loyalty points on a paid booking');
    }
    if (booking.paymentStatus !== 'PENDING') {
        throw new Error('Cannot apply loyalty points. Booking must be approved by provider first.');
    }
    // Calculate new discount: 10 points = ₹1
    const loyaltyDiscountAmount = loyaltyPointsToRedeem > 0
        ? Math.round((loyaltyPointsToRedeem / 10) * 100) / 100
        : 0;
    // Validate discount doesn't exceed booking total
    if (loyaltyDiscountAmount > booking.totalAmount) {
        const maxPoints = Math.floor(booking.totalAmount * 10);
        throw new Error(`Discount (₹${loyaltyDiscountAmount}) exceeds booking amount (₹${booking.totalAmount}). Max points: ${maxPoints}.`);
    }
    const finalPayableAmount = Math.round((booking.totalAmount - loyaltyDiscountAmount) * 100) / 100;
    // Fetch wallet
    const wallet = yield prisma_1.default.loyaltyWallet.findUnique({
        where: { consumerId },
    });
    if (loyaltyPointsToRedeem > 0 && !wallet) {
        throw new Error('Loyalty wallet not found');
    }
    // Check if user has enough points (no deduction yet, just validation)
    if (loyaltyPointsToRedeem > ((wallet === null || wallet === void 0 ? void 0 : wallet.pointsBalance) || 0)) {
        throw new Error(`Insufficient points. Available: ${(wallet === null || wallet === void 0 ? void 0 : wallet.pointsBalance) || 0}, requested: ${loyaltyPointsToRedeem}.`);
    }
    // Update booking with new loyalty values (points will be deducted at payment time)
    const updatedBooking = yield prisma_1.default.booking.update({
        where: { id: bookingId },
        data: {
            loyaltyPointsUsed: loyaltyPointsToRedeem,
            loyaltyDiscountAmount,
            finalPayableAmount,
        },
        include: {
            service: { select: { title: true, basePrice: true } },
            provider: { include: { user: { select: { name: true } } } },
        },
    });
    return updatedBooking;
});
exports.applyLoyaltyToBooking = applyLoyaltyToBooking;
/**
 * Get busy slots for a provider on a specific date
 */
const getBusySlots = (serviceId, date) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
        select: { providerId: true },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    const bookings = yield prisma_1.default.booking.findMany({
        where: {
            providerId: service.providerId,
            scheduledDate: {
                gte: startOfDay,
                lte: endOfDay,
            },
            status: {
                in: ['PENDING', 'APPROVED', 'ACCEPTED', 'IN_PROGRESS'],
            },
        },
        select: {
            scheduledTime: true,
        },
    });
    return bookings.map((b) => b.scheduledTime);
});
exports.getBusySlots = getBusySlots;
/**
 * Calculate booking amount based on Smart Brief data
 */
const calculateBookingAmount = (basePrice, smartBriefData) => {
    var _a, _b;
    let totalAmount = basePrice;
    // Step 1: Space size multiplier
    const sizeMultipliers = {
        // Cleaning & Pest Control
        small: 1.0,
        medium: 1.3,
        large: 1.6,
        'extra-large': 2.0,
        // AC Services
        '1-unit': 1.0,
        '2-units': 2.0,
        '3-units': 3.0,
        '4-plus': 4.0,
        // Plumbing
        bathroom: 1.0,
        kitchen: 1.2,
        multiple: 2.0,
        outdoor: 1.5,
        // Electrical, Painting & Others
        'single-point': 1.0,
        room: 1.5,
        'single-room': 1.0,
        'multiple-rooms': 2.5,
        'full-house': 5.0,
        exterior: 3.0,
    };
    const sizeMultiplier = sizeMultipliers[smartBriefData.spaceSize] || sizeMultipliers[(_a = smartBriefData.spaceSize) === null || _a === void 0 ? void 0 : _a.toLowerCase()] || 1.0;
    totalAmount *= sizeMultiplier;
    // Step 2: Requirements factor (each requirement adds 10%)
    const requirements = smartBriefData.requirements || [];
    const requirementsFactor = 1 + (requirements.length * 0.1);
    totalAmount *= requirementsFactor;
    // Step 3: Service history (no adjustment needed, just for provider info)
    // Step 4: Desired outcome multiplier
    const outcomeMultipliers = {
        // Cleaning
        'quick-refresh': 1.0,
        'standard-clean': 1.2,
        'deep-hygiene': 1.5,
        // AC Services
        'basic-service': 1.0,
        'deep-service': 1.5,
        repair: 1.2,
        // Plumbing & Electrical & Appliance Repair
        'quick-fix': 1.0,
        'standard-repair': 1.5,
        'major-work': 2.5,
        inspection: 1.0,
        installation: 2.0,
        diagnosis: 1.0,
        maintenance: 1.2,
        // Carpentry
        minor: 1.0,
        moderate: 1.5,
        major: 2.5,
        // Painting
        basic: 1.0,
        premium: 1.8,
        luxury: 2.5,
        // Pest Control
        general: 1.0,
        intensive: 1.5,
        'eco-friendly': 1.3,
    };
    const outcomeMultiplier = outcomeMultipliers[smartBriefData.desiredOutcome] || outcomeMultipliers[(_b = smartBriefData.desiredOutcome) === null || _b === void 0 ? void 0 : _b.toLowerCase()] || 1.0;
    totalAmount *= outcomeMultiplier;
    // Round to 2 decimal places
    return Math.round(totalAmount * 100) / 100;
};
/**
 * Get booking by ID
 */
const getBookingById = (bookingId, userId, userRole) => __awaiter(void 0, void 0, void 0, function* () {
    const booking = yield prisma_1.default.booking.findUnique({
        where: { id: bookingId },
        include: {
            consumer: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phoneNumber: true,
                },
            },
            service: {
                select: {
                    id: true,
                    title: true,
                    description: true,
                    basePrice: true,
                    images: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phoneNumber: true,
                        },
                    },
                },
            },
            qualityAudit: true,
        },
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    // Verify access rights
    if (userRole === 'CONSUMER' && booking.consumerId !== userId) {
        throw new Error('Unauthorized access to this booking');
    }
    if (userRole === 'PROVIDER') {
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId },
        });
        if (!provider || booking.providerId !== provider.id) {
            throw new Error('Unauthorized access to this booking');
        }
    }
    return booking;
});
exports.getBookingById = getBookingById;
/**
 * Cancel booking (Consumer action)
 */
const cancelBooking = (bookingId, consumerId, reason) => __awaiter(void 0, void 0, void 0, function* () {
    const booking = yield prisma_1.default.booking.findUnique({
        where: { id: bookingId },
        include: {
            consumer: {
                select: {
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.consumerId !== consumerId) {
        throw new Error('Unauthorized: This booking does not belong to you');
    }
    if (!['PENDING', 'APPROVED', 'ACCEPTED'].includes(booking.status)) {
        throw new Error(`Cannot cancel booking with status: ${booking.status}`);
    }
    // Update booking status
    const updatedBooking = yield prisma_1.default.booking.update({
        where: { id: bookingId },
        data: {
            status: 'CANCELLED',
            cancellationReason: reason,
        },
    });
    // Send email to provider
    try {
        yield (0, email_util_1.sendEmail)({
            to: booking.provider.user.email,
            subject: 'Booking Cancelled - Urban Rozgar',
            html: `
        <h1>Booking Cancelled</h1>
        <p>Hi ${booking.provider.user.name},</p>
        <p>${booking.consumer.name} has cancelled their booking for <strong>${booking.service.title}</strong>.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p><strong>Scheduled Date:</strong> ${new Date(booking.scheduledDate).toLocaleDateString()}</p>
        <p>Thank you for using Urban Rozgar!</p>
      `,
        });
    }
    catch (error) {
        console.error('Failed to send cancellation email:', error);
    }
    return updatedBooking;
});
exports.cancelBooking = cancelBooking;
/**
 * Accept a booking request (Provider action)
 * NEW FLOW: Updates status to APPROVED and paymentStatus to APPROVED
 */
const acceptBookingRequest = (bookingId, providerId) => __awaiter(void 0, void 0, void 0, function* () {
    // Find booking and verify it belongs to this provider
    const booking = yield prisma_1.default.booking.findUnique({
        where: { id: bookingId },
        include: {
            consumer: {
                select: {
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
            provider: {
                select: {
                    id: true,
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.provider.id !== providerId) {
        throw new Error('You are not authorized to accept this booking');
    }
    if (booking.status !== 'PENDING') {
        throw new Error(`Cannot accept booking with status: ${booking.status}`);
    }
    // Check if provider already has another booking at the same time
    const existingBooking = yield prisma_1.default.booking.findFirst({
        where: {
            providerId: providerId,
            scheduledDate: booking.scheduledDate,
            scheduledTime: booking.scheduledTime,
            status: {
                in: ['APPROVED', 'ACCEPTED', 'IN_PROGRESS'],
            },
            NOT: {
                id: bookingId,
            },
        },
    });
    if (existingBooking) {
        throw new Error('You already have another booking confirmed for this time slot. Please reject this request.');
    }
    // Update booking status to APPROVED and paymentStatus to PENDING
    const updatedBooking = yield prisma_1.default.booking.update({
        where: { id: bookingId },
        data: {
            status: 'APPROVED',
            paymentStatus: 'PENDING',
        },
        include: {
            consumer: {
                select: {
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });
    // Send email notification to consumer
    try {
        const paymentUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/consumer/bookings/${bookingId}`;
        yield (0, email_util_1.sendEmail)({
            to: updatedBooking.consumer.email,
            subject: 'Booking Accepted - Payment Required - Urban Rozgar',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #FF6A3D 0%, #FF8A5D 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2EE6A6; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #666; }
            .detail-value { color: #333; }
            .pay-button { display: inline-block; background: #2EE6A6; color: #0E0F12; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; text-align: center; }
            .pay-button:hover { background: #26D399; }
            .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            .amount { font-size: 24px; color: #FF6A3D; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Booking Accepted!</h1>
            </div>
            <div class="content">
              <p>Hi ${updatedBooking.consumer.name},</p>
              <p>Great news! <strong>${updatedBooking.provider.user.name}</strong> has accepted your booking request for <strong>${updatedBooking.service.title}</strong>.</p>
              
              <div class="booking-details">
                <h3 style="margin-top: 0; color: #FF6A3D;">Booking Details</h3>
                <div class="detail-row">
                  <span class="detail-label">Service:</span>
                  <span class="detail-value">${updatedBooking.service.title}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Provider:</span>
                  <span class="detail-value">${updatedBooking.provider.user.name}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Scheduled Date:</span>
                  <span class="detail-value">${new Date(updatedBooking.scheduledDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Scheduled Time:</span>
                  <span class="detail-value">${updatedBooking.scheduledTime}</span>
                </div>
                <div class="detail-row" style="border-bottom: none;">
                  <span class="detail-label">Amount:</span>
                  <span class="amount">₹${updatedBooking.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <p style="background: #FFF3E0; padding: 15px; border-radius: 8px; border-left: 4px solid #FF6A3D;">
                <strong>⚠️ Action Required:</strong> Please complete the payment to confirm your booking.
              </p>

              <div style="text-align: center; margin: 30px 0;">
                <a href="${paymentUrl}" class="pay-button">
                  💳 PAY NOW
                </a>
              </div>

              <p>Thank you for choosing Urban Rozgar!</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Urban Rozgar. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
        });
    }
    catch (error) {
        console.error('Failed to send booking approval email:', error);
    }
    return updatedBooking;
});
exports.acceptBookingRequest = acceptBookingRequest;
/**
 * Reject a booking request (Provider action)
 * NEW FLOW: Updates status to CANCELLED and paymentStatus to CANCELLED
 */
const rejectBookingRequest = (bookingId, providerId, reason) => __awaiter(void 0, void 0, void 0, function* () {
    // Find booking and verify it belongs to this provider
    const booking = yield prisma_1.default.booking.findUnique({
        where: { id: bookingId },
        include: {
            consumer: {
                select: {
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
            provider: {
                select: {
                    id: true,
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.provider.id !== providerId) {
        throw new Error('You are not authorized to reject this booking');
    }
    if (booking.status !== 'PENDING') {
        throw new Error(`Cannot reject booking with status: ${booking.status}`);
    }
    // Update booking status to CANCELLED and paymentStatus to CANCELLED
    const updatedBooking = yield prisma_1.default.booking.update({
        where: { id: bookingId },
        data: {
            status: 'CANCELLED',
            paymentStatus: 'CANCELLED',
            cancellationReason: reason,
        },
        include: {
            consumer: {
                select: {
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });
    // Send email notification to consumer
    try {
        yield (0, email_util_1.sendEmail)({
            to: updatedBooking.consumer.email,
            subject: 'Booking Update - Urban Rozgar',
            html: `
        <h1>Booking Request Update</h1>
        <p>Hi ${updatedBooking.consumer.name},</p>
        <p>Unfortunately, ${updatedBooking.provider.user.name} is unable to accept your booking request for <strong>${updatedBooking.service.title}</strong>.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p>Don't worry! You can browse other providers offering similar services on Urban Rozgar.</p>
        <p>Thank you for your understanding.</p>
      `,
        });
    }
    catch (error) {
        console.error('Failed to send booking rejection email:', error);
    }
    return updatedBooking;
});
exports.rejectBookingRequest = rejectBookingRequest;
/**
 * Get upcoming bookings for a consumer
 */
const getUpcomingBookings = (userId, limit) => __awaiter(void 0, void 0, void 0, function* () {
    const bookings = yield prisma_1.default.booking.findMany({
        where: {
            consumerId: userId,
            status: {
                in: ['PENDING', 'APPROVED', 'ACCEPTED', 'IN_PROGRESS', 'CANCELLED'],
            },
            scheduledDate: {
                gte: new Date(),
            },
        },
        take: limit || 10,
        orderBy: {
            scheduledDate: 'asc',
        },
        include: {
            service: {
                select: {
                    title: true,
                    basePrice: true,
                    images: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });
    return bookings;
});
exports.getUpcomingBookings = getUpcomingBookings;
/**
 * Cancel booking by provider (Provider action)
 * Provider can cancel ACCEPTED bookings
 */
const cancelBookingByProvider = (bookingId, providerId, reason) => __awaiter(void 0, void 0, void 0, function* () {
    const booking = yield prisma_1.default.booking.findUnique({
        where: { id: bookingId },
        include: {
            consumer: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
            provider: {
                select: {
                    id: true,
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            loyaltyTransaction: true,
        },
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.provider.id !== providerId) {
        throw new Error('You are not authorized to cancel this booking');
    }
    if (booking.status !== 'ACCEPTED') {
        throw new Error(`Cannot cancel booking with status: ${booking.status}. Only ACCEPTED bookings can be cancelled.`);
    }
    // Update booking status to CANCELLED and paymentStatus to CANCELLED
    // Also handle loyalty points deduction if points were earned
    const updatedBooking = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Update booking status
        const updated = yield tx.booking.update({
            where: { id: bookingId },
            data: {
                status: 'CANCELLED',
                paymentStatus: 'CANCELLED',
                cancellationReason: reason,
            },
            include: {
                consumer: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                service: {
                    select: {
                        title: true,
                    },
                },
                provider: {
                    include: {
                        user: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
        });
        // Deduct loyalty points if they were earned from this booking
        // Check if there's an EARN transaction for this booking
        const earnTransaction = booking.loyaltyTransaction;
        if (earnTransaction && earnTransaction.type === 'EARN' && earnTransaction.points > 0) {
            // Get consumer's loyalty wallet
            const wallet = yield tx.loyaltyWallet.findUnique({
                where: { consumerId: booking.consumer.id },
            });
            if (wallet) {
                // Deduct points from wallet (can go negative)
                yield tx.loyaltyWallet.update({
                    where: { id: wallet.id },
                    data: {
                        pointsBalance: {
                            decrement: earnTransaction.points,
                        },
                    },
                });
                // Create a REGAIN transaction to record the deduction
                yield tx.loyaltyTransaction.create({
                    data: {
                        walletId: wallet.id,
                        bookingId: null, // Set to null since booking already has EARN transaction
                        points: -earnTransaction.points, // Negative to indicate deduction
                        type: 'REGAIN',
                    },
                });
            }
        }
        return updated;
    }));
    // Send email notification to consumer
    try {
        yield (0, email_util_1.sendEmail)({
            to: updatedBooking.consumer.email,
            subject: 'Booking Cancelled by Provider - Urban Rozgar',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #FF6A3D 0%, #FF8A5D 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #FF6A3D; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .detail-label { font-weight: bold; color: #666; }
            .detail-value { color: #333; }
            .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            .alert-box { background: #FFF3E0; padding: 15px; border-radius: 8px; border-left: 4px solid #FF6A3D; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Booking Cancelled</h1>
            </div>
            <div class="content">
              <p>Hi ${updatedBooking.consumer.name},</p>
              <p>We regret to inform you that <strong>${updatedBooking.provider.user.name}</strong> has cancelled your booking for <strong>${updatedBooking.service.title}</strong>.</p>
              
              <div class="booking-details">
                <h3 style="margin-top: 0; color: #FF6A3D;">Booking Details</h3>
                <div class="detail-row">
                  <span class="detail-label">Service:</span>
                  <span class="detail-value">${updatedBooking.service.title}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Provider:</span>
                  <span class="detail-value">${updatedBooking.provider.user.name}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Scheduled Date:</span>
                  <span class="detail-value">${new Date(updatedBooking.scheduledDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Scheduled Time:</span>
                  <span class="detail-value">${updatedBooking.scheduledTime}</span>
                </div>
                <div class="detail-row" style="border-bottom: none;">
                  <span class="detail-label">Cancellation Reason:</span>
                  <span class="detail-value">${reason}</span>
                </div>
              </div>

              <div class="alert-box">
                <strong>💰 Refund Information:</strong> If you have already made a payment, a full refund will be processed to your original payment method within 5-7 business days.
              </div>

              <p>We apologize for any inconvenience caused. You can browse other providers offering similar services on Urban Rozgar.</p>
              
              <p>Thank you for your understanding.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Urban Rozgar. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
        });
    }
    catch (error) {
        console.error('Failed to send booking cancellation email:', error);
    }
    return updatedBooking;
});
exports.cancelBookingByProvider = cancelBookingByProvider;
/**
 * Get recent completed bookings for a consumer
 */
const getRecentBookings = (userId, limit) => __awaiter(void 0, void 0, void 0, function* () {
    const bookings = yield prisma_1.default.booking.findMany({
        where: {
            consumerId: userId,
            status: 'COMPLETED',
        },
        take: limit || 10,
        orderBy: {
            updatedAt: 'desc',
        },
        include: {
            service: {
                select: {
                    title: true,
                    basePrice: true,
                    images: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            qualityAudit: {
                select: {
                    overallRating: true,
                },
            },
        },
    });
    return bookings;
});
exports.getRecentBookings = getRecentBookings;
//# sourceMappingURL=booking.services.js.map