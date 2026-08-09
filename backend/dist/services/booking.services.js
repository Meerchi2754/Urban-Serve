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
exports.getRecentBookings = exports.getUpcomingBookings = exports.rejectBookingRequest = exports.acceptBookingRequest = exports.cancelBooking = exports.getBookingById = exports.getBusySlots = exports.applyLoyaltyToBooking = exports.createBooking = void 0;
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
    // --- Create booking + deduct points in a single transaction ---
    const booking = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Create the booking record
        const newBooking = yield tx.booking.create({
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
        // If loyalty points were redeemed, deduct from wallet and record transaction
        if (loyaltyPointsToRedeem > 0 && walletId) {
            // Deduct points from wallet
            yield tx.loyaltyWallet.update({
                where: { id: walletId },
                data: {
                    pointsBalance: { decrement: loyaltyPointsToRedeem },
                },
            });
            // Create REDEEM loyalty transaction
            yield tx.loyaltyTransaction.create({
                data: {
                    walletId: walletId,
                    bookingId: newBooking.id,
                    points: -loyaltyPointsToRedeem, // Negative for redemption
                    type: 'REDEEM',
                },
            });
        }
        return newBooking;
    }));
    return booking;
});
exports.createBooking = createBooking;
/**
 * Apply or update loyalty points on an existing unpaid booking
 * Called from the booking confirmation page before payment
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
    // If user previously applied points, we need to restore them first
    const previousPointsUsed = booking.loyaltyPointsUsed || 0;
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
    // Calculate effective balance: current balance + previously used points (being restored)
    const effectiveBalance = ((wallet === null || wallet === void 0 ? void 0 : wallet.pointsBalance) || 0) + previousPointsUsed;
    if (loyaltyPointsToRedeem > effectiveBalance) {
        throw new Error(`Insufficient points. Available: ${effectiveBalance}, requested: ${loyaltyPointsToRedeem}.`);
    }
    // Perform atomic update
    const updatedBooking = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // 1. If there was a previous REDEEM transaction, delete it and restore points
        if (previousPointsUsed > 0 && wallet) {
            const existingRedeem = yield tx.loyaltyTransaction.findFirst({
                where: { bookingId, type: 'REDEEM' },
            });
            if (existingRedeem) {
                yield tx.loyaltyTransaction.delete({ where: { id: existingRedeem.id } });
            }
            // Restore previous points
            yield tx.loyaltyWallet.update({
                where: { id: wallet.id },
                data: { pointsBalance: { increment: previousPointsUsed } },
            });
        }
        // 2. Update booking with new values
        const updated = yield tx.booking.update({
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
        // 3. If new points to redeem, deduct and create transaction
        if (loyaltyPointsToRedeem > 0 && wallet) {
            yield tx.loyaltyWallet.update({
                where: { id: wallet.id },
                data: { pointsBalance: { decrement: loyaltyPointsToRedeem } },
            });
            yield tx.loyaltyTransaction.create({
                data: {
                    walletId: wallet.id,
                    bookingId,
                    points: -loyaltyPointsToRedeem,
                    type: 'REDEEM',
                },
            });
        }
        return updated;
    }));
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
                in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'],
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
    if (!['PENDING', 'ACCEPTED'].includes(booking.status)) {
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
                in: ['ACCEPTED', 'IN_PROGRESS'],
            },
            NOT: {
                id: bookingId,
            },
        },
    });
    if (existingBooking) {
        throw new Error('You already have another booking confirmed for this time slot. Please reject this request.');
    }
    // Update booking status to ACCEPTED
    const updatedBooking = yield prisma_1.default.booking.update({
        where: { id: bookingId },
        data: {
            status: 'ACCEPTED',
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
            subject: 'Booking Accepted - Urban Rozgar',
            html: `
        <h1>Your Booking Has Been Accepted!</h1>
        <p>Hi ${updatedBooking.consumer.name},</p>
        <p>Great news! ${updatedBooking.provider.user.name} has accepted your booking request for <strong>${updatedBooking.service.title}</strong>.</p>
        <p><strong>Scheduled Date:</strong> ${new Date(updatedBooking.scheduledDate).toLocaleDateString()}</p>
        <p><strong>Scheduled Time:</strong> ${updatedBooking.scheduledTime}</p>
        <p>You can view your booking details in your dashboard.</p>
        <p>Thank you for using Urban Rozgar!</p>
      `,
        });
    }
    catch (error) {
        console.error('Failed to send booking acceptance email:', error);
    }
    return updatedBooking;
});
exports.acceptBookingRequest = acceptBookingRequest;
/**
 * Reject a booking request (Provider action)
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
    // Update booking status to REJECTED
    const updatedBooking = yield prisma_1.default.booking.update({
        where: { id: bookingId },
        data: {
            status: 'REJECTED',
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
                in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'],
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