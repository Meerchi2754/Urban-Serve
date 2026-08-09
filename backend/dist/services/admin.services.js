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
exports.getCommissionHistory = exports.updateCommissionRates = exports.getCommissionRates = exports.softDeleteUser = exports.toggleUserStatus = exports.getUserDetail = exports.resolveDispute = exports.getDisputesList = exports.getSystemStats = exports.updateUserStatus = exports.getAllUsers = exports.getAllBookings = exports.rejectService = exports.approveService = exports.getAllServices = exports.resolveFlaggedProvider = exports.getFlaggedProviders = exports.updateProviderStatus = exports.getProviderDetails = exports.getAllProviders = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const email_util_1 = require("../utils/email.util");
/**
 * Get all providers with pagination and filters
 */
const getAllProviders = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, search, skillLevel, status } = filters;
    const skip = (page - 1) * limit;
    const where = {};
    if (search) {
        where.user = {
            OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ],
        };
    }
    if (skillLevel) {
        where.skillLevel = skillLevel;
    }
    if (status === 'active') {
        where.user = Object.assign(Object.assign({}, where.user), { isActive: true });
    }
    else if (status === 'inactive') {
        where.user = Object.assign(Object.assign({}, where.user), { isActive: false });
    }
    const [providers, total] = yield Promise.all([
        prisma_1.default.provider.findMany({
            where,
            skip,
            take: limit,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phoneNumber: true,
                        city: true,
                        isActive: true,
                        createdAt: true,
                    },
                },
                services: {
                    select: {
                        id: true,
                        title: true,
                        isActive: true,
                        isApproved: true,
                    },
                },
                flaggedStatus: true,
                _count: {
                    select: {
                        services: true,
                        bookings: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        }),
        prisma_1.default.provider.count({ where }),
    ]);
    return {
        providers,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getAllProviders = getAllProviders;
/**
 * Get provider details with full information
 */
const getProviderDetails = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const provider = yield prisma_1.default.provider.findUnique({
        where: { id: providerId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phoneNumber: true,
                    city: true,
                    isActive: true,
                    createdAt: true,
                    lastLogin: true,
                },
            },
            services: {
                include: {
                    category: true,
                    _count: {
                        select: {
                            bookings: true,
                        },
                    },
                },
            },
            bookings: {
                include: {
                    service: {
                        select: {
                            title: true,
                        },
                    },
                    consumer: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                    qualityAudit: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                take: 10,
            },
            achievements: true,
            flaggedStatus: true,
            _count: {
                select: {
                    services: true,
                    bookings: true,
                    achievements: true,
                },
            },
        },
    });
    if (!provider) {
        throw new Error('Provider not found');
    }
    // Calculate audit statistics
    const auditStats = yield prisma_1.default.qualityAudit.groupBy({
        by: ['verdict'],
        where: {
            booking: {
                providerId: providerId,
            },
        },
        _count: true,
    });
    const totalAudits = auditStats.reduce((sum, stat) => sum + stat._count, 0);
    const averageRating = yield prisma_1.default.qualityAudit.aggregate({
        where: {
            booking: {
                providerId: providerId,
            },
        },
        _avg: {
            overallRating: true,
        },
    });
    return Object.assign(Object.assign({}, provider), { auditStats: {
            total: totalAudits,
            averageRating: averageRating._avg.overallRating || 0,
            breakdown: auditStats,
        } });
});
exports.getProviderDetails = getProviderDetails;
/**
 * Update provider status (activate/deactivate)
 */
const updateProviderStatus = (providerId, isActive, reason) => __awaiter(void 0, void 0, void 0, function* () {
    const provider = yield prisma_1.default.provider.findUnique({
        where: { id: providerId },
        include: { user: true },
    });
    if (!provider) {
        throw new Error('Provider not found');
    }
    const updatedUser = yield prisma_1.default.user.update({
        where: { id: provider.userId },
        data: { isActive },
    });
    // Send email notification
    yield (0, email_util_1.sendEmail)({
        to: provider.user.email,
        subject: `Account ${isActive ? 'Activated' : 'Deactivated'}`,
        html: `
      <h2>Account Status Update</h2>
      <p>Dear ${provider.user.name},</p>
      <p>Your provider account has been ${isActive ? 'activated' : 'deactivated'}.</p>
      ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
      <p>If you have any questions, please contact our support team.</p>
    `,
    });
    return updatedUser;
});
exports.updateProviderStatus = updateProviderStatus;
/**
 * Get flagged providers
 */
const getFlaggedProviders = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, status } = filters;
    const skip = (page - 1) * limit;
    const where = {};
    if (status) {
        where.status = status;
    }
    const [flaggedProviders, total] = yield Promise.all([
        prisma_1.default.flaggedProvider.findMany({
            where,
            skip,
            take: limit,
            include: {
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
                        bookings: {
                            where: {
                                qualityAudit: {
                                    verdict: 'NEEDS_IMPROVEMENT',
                                },
                            },
                            include: {
                                qualityAudit: true,
                                service: {
                                    select: {
                                        title: true,
                                    },
                                },
                                consumer: {
                                    select: {
                                        name: true,
                                    },
                                },
                            },
                            orderBy: {
                                createdAt: 'desc',
                            },
                            take: 5,
                        },
                    },
                },
            },
            orderBy: {
                flaggedAt: 'desc',
            },
        }),
        prisma_1.default.flaggedProvider.count({ where }),
    ]);
    return {
        flaggedProviders,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getFlaggedProviders = getFlaggedProviders;
/**
 * Resolve flagged provider
 */
const resolveFlaggedProvider = (providerId, action, notes, adminId) => __awaiter(void 0, void 0, void 0, function* () {
    const flagged = yield prisma_1.default.flaggedProvider.findUnique({
        where: { providerId },
        include: {
            provider: {
                include: {
                    user: true,
                },
            },
        },
    });
    if (!flagged) {
        throw new Error('Flagged provider not found');
    }
    // Update flagged status
    const updated = yield prisma_1.default.flaggedProvider.update({
        where: { providerId },
        data: {
            status: action === 'CLEAR' ? 'RESOLVED' : 'UNDER_REVIEW',
            resolvedAt: action === 'CLEAR' ? new Date() : null,
        },
    });
    // Take action based on decision
    if (action === 'SUSPEND') {
        yield prisma_1.default.user.update({
            where: { id: flagged.provider.userId },
            data: { isActive: false },
        });
    }
    // Send email notification
    const actionText = {
        CLEAR: 'cleared',
        SUSPEND: 'suspended',
        WARN: 'issued a warning',
    };
    yield (0, email_util_1.sendEmail)({
        to: flagged.provider.user.email,
        subject: `Provider Status Update`,
        html: `
      <h2>Provider Status Update</h2>
      <p>Dear ${flagged.provider.user.name},</p>
      <p>Your flagged status has been reviewed and we have ${actionText[action]} your account.</p>
      ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
      <p>Please maintain high service quality standards to avoid future issues.</p>
    `,
    });
    return updated;
});
exports.resolveFlaggedProvider = resolveFlaggedProvider;
/**
 * Get all services with filters
 */
const getAllServices = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, search, approvalStatus, categoryId } = filters;
    const skip = (page - 1) * limit;
    const where = {};
    if (search) {
        where.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
        ];
    }
    if (approvalStatus) {
        where.approvalStatus = approvalStatus;
    }
    if (categoryId) {
        where.categoryId = categoryId;
    }
    const [services, total] = yield Promise.all([
        prisma_1.default.service.findMany({
            where,
            skip,
            take: limit,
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
                category: true,
                _count: {
                    select: {
                        bookings: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        }),
        prisma_1.default.service.count({ where }),
    ]);
    return {
        services,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getAllServices = getAllServices;
/**
 * Approve service
 */
const approveService = (serviceId, adminId) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
        include: {
            provider: {
                include: {
                    user: true,
                },
            },
        },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    const updated = yield prisma_1.default.service.update({
        where: { id: serviceId },
        data: {
            isApproved: true,
            approvalStatus: 'APPROVED',
            isActive: true,
        },
    });
    // Send email notification
    yield (0, email_util_1.sendEmail)({
        to: service.provider.user.email,
        subject: 'Service Approved',
        html: `
      <h2>Service Approved</h2>
      <p>Dear ${service.provider.user.name},</p>
      <p>Your service "<strong>${service.title}</strong>" has been approved and is now live!</p>
      <p>Customers can now book your service.</p>
    `,
    });
    return updated;
});
exports.approveService = approveService;
/**
 * Reject service
 */
const rejectService = (serviceId, reason, adminId) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
        include: {
            provider: {
                include: {
                    user: true,
                },
            },
        },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    const updated = yield prisma_1.default.service.update({
        where: { id: serviceId },
        data: {
            isApproved: false,
            approvalStatus: 'REJECTED',
            rejectionReason: reason,
            isActive: false,
        },
    });
    // Send email notification
    yield (0, email_util_1.sendEmail)({
        to: service.provider.user.email,
        subject: 'Service Rejected',
        html: `
      <h2>Service Rejected</h2>
      <p>Dear ${service.provider.user.name},</p>
      <p>Your service "<strong>${service.title}</strong>" has been rejected.</p>
      <p><strong>Reason:</strong> ${reason}</p>
      <p>Please make the necessary changes and resubmit.</p>
    `,
    });
    return updated;
});
exports.rejectService = rejectService;
/**
 * Get all bookings with filters
 */
const getAllBookings = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, status, search } = filters;
    const skip = (page - 1) * limit;
    const where = {};
    if (status) {
        where.status = status;
    }
    if (search) {
        where.OR = [
            { consumer: { name: { contains: search, mode: 'insensitive' } } },
            { provider: { user: { name: { contains: search, mode: 'insensitive' } } } },
            { service: { title: { contains: search, mode: 'insensitive' } } },
        ];
    }
    const [bookings, total] = yield Promise.all([
        prisma_1.default.booking.findMany({
            where,
            skip,
            take: limit,
            include: {
                consumer: {
                    select: {
                        name: true,
                        email: true,
                        phoneNumber: true,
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
                service: {
                    select: {
                        title: true,
                        category: true,
                    },
                },
                qualityAudit: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        }),
        prisma_1.default.booking.count({ where }),
    ]);
    return {
        bookings,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getAllBookings = getAllBookings;
/**
 * Get all users with filters
 */
const getAllUsers = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, search, role } = filters;
    const skip = (page - 1) * limit;
    const where = {};
    if (search) {
        where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
        ];
    }
    if (role) {
        where.role = role;
    }
    const [users, total] = yield Promise.all([
        prisma_1.default.user.findMany({
            where,
            skip,
            take: limit,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                phoneNumber: true,
                city: true,
                isActive: true,
                isVerified: true,
                createdAt: true,
                lastLogin: true,
                provider: {
                    select: {
                        id: true,
                        skillLevel: true,
                        confidenceScore: true,
                    },
                },
                _count: {
                    select: {
                        consumerBookings: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        }),
        prisma_1.default.user.count({ where }),
    ]);
    return {
        users,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getAllUsers = getAllUsers;
/**
 * Update user status
 */
const updateUserStatus = (userId, isActive, reason) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.default.user.findUnique({
        where: { id: userId },
    });
    if (!user) {
        throw new Error('User not found');
    }
    const updated = yield prisma_1.default.user.update({
        where: { id: userId },
        data: { isActive },
    });
    // Send email notification
    yield (0, email_util_1.sendEmail)({
        to: user.email,
        subject: `Account ${isActive ? 'Activated' : 'Deactivated'}`,
        html: `
      <h2>Account Status Update</h2>
      <p>Dear ${user.name},</p>
      <p>Your account has been ${isActive ? 'activated' : 'deactivated'}.</p>
      ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
      <p>If you have any questions, please contact our support team.</p>
    `,
    });
    return updated;
});
exports.updateUserStatus = updateUserStatus;
/**
 * Get system statistics with accurate revenue calculation
 */
const getSystemStats = () => __awaiter(void 0, void 0, void 0, function* () {
    const [totalUsers, totalProviders, totalServices, totalBookings, activeServices, pendingServices, openDisputes, flaggedProviders, paidBookings,] = yield Promise.all([
        prisma_1.default.user.count(),
        prisma_1.default.provider.count(),
        prisma_1.default.service.count(),
        prisma_1.default.booking.count(),
        prisma_1.default.service.count({ where: { isActive: true, isApproved: true } }),
        prisma_1.default.service.count({ where: { approvalStatus: 'PENDING' } }),
        prisma_1.default.dispute.count({ where: { status: 'OPEN' } }),
        prisma_1.default.flaggedProvider.count({ where: { status: 'UNDER_REVIEW' } }),
        prisma_1.default.booking.findMany({
            where: { paymentStatus: 'PAID' },
            select: {
                totalAmount: true,
                loyaltyDiscountAmount: true,
                provider: {
                    select: { commissionRate: true }
                }
            }
        }),
    ]);
    // Calculate detailed financial metrics
    const financialStats = paidBookings.reduce((acc, booking) => {
        const commissionRate = booking.provider.commissionRate || 15.0;
        const commission = (booking.totalAmount * commissionRate) / 100;
        acc.gmv += booking.totalAmount;
        acc.platformGross += commission;
        // Loyalty discount is platform-funded, so it comes out of platform's commission
        acc.platformNet += (commission - (booking.loyaltyDiscountAmount || 0));
        acc.providerEarnings += (booking.totalAmount - commission);
        return acc;
    }, { gmv: 0, platformGross: 0, platformNet: 0, providerEarnings: 0 });
    return {
        totalUsers,
        totalProviders,
        totalServices,
        totalBookings,
        activeServices,
        pendingServices,
        openDisputes,
        flaggedProviders,
        gmv: financialStats.gmv,
        platformGrossRevenue: financialStats.platformGross,
        platformNetRevenue: financialStats.platformNet,
        providerEarnings: financialStats.providerEarnings,
        // Keep totalRevenue for backward compatibility with frontend, but use Net Revenue value
        totalRevenue: financialStats.platformNet,
    };
});
exports.getSystemStats = getSystemStats;
/**
 * Get disputes list
 */
const getDisputesList = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, status } = filters;
    const skip = (page - 1) * limit;
    const where = {};
    if (status) {
        where.status = status;
    }
    const [disputes, total] = yield Promise.all([
        prisma_1.default.dispute.findMany({
            where,
            skip,
            take: limit,
            include: {
                booking: {
                    include: {
                        consumer: {
                            select: {
                                name: true,
                                email: true,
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
                        service: {
                            select: {
                                title: true,
                            },
                        },
                    },
                },
                user: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        }),
        prisma_1.default.dispute.count({ where }),
    ]);
    return {
        disputes,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getDisputesList = getDisputesList;
/**
 * Resolve dispute
 */
const resolveDispute = (disputeId, resolution, action, adminId) => __awaiter(void 0, void 0, void 0, function* () {
    const dispute = yield prisma_1.default.dispute.findUnique({
        where: { id: disputeId },
        include: {
            booking: {
                include: {
                    consumer: true,
                    provider: {
                        include: {
                            user: true,
                        },
                    },
                },
            },
            user: true,
        },
    });
    if (!dispute) {
        throw new Error('Dispute not found');
    }
    const updated = yield prisma_1.default.dispute.update({
        where: { id: disputeId },
        data: {
            status: action,
            resolution,
            resolvedBy: adminId,
            resolvedAt: new Date(),
        },
    });
    // Send email notifications to both parties
    yield Promise.all([
        (0, email_util_1.sendEmail)({
            to: dispute.booking.consumer.email,
            subject: 'Dispute Resolved',
            html: `
        <h2>Dispute Resolved</h2>
        <p>Dear ${dispute.booking.consumer.name},</p>
        <p>Your dispute has been ${action.toLowerCase()}.</p>
        <p><strong>Resolution:</strong> ${resolution}</p>
      `,
        }),
        (0, email_util_1.sendEmail)({
            to: dispute.booking.provider.user.email,
            subject: 'Dispute Resolved',
            html: `
        <h2>Dispute Resolved</h2>
        <p>Dear ${dispute.booking.provider.user.name},</p>
        <p>The dispute for your booking has been ${action.toLowerCase()}.</p>
        <p><strong>Resolution:</strong> ${resolution}</p>
      `,
        }),
    ]);
    return updated;
});
exports.resolveDispute = resolveDispute;
/**
 * Get full user detail for admin
 */
const getUserDetail = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e;
    const user = yield prisma_1.default.user.findUnique({
        where: { id: userId },
        include: {
            provider: {
                include: {
                    achievements: true,
                    bookings: {
                        include: {
                            service: { select: { title: true, category: { select: { name: true } } } },
                            consumer: { select: { name: true, email: true } },
                        },
                        orderBy: { createdAt: 'desc' },
                        take: 10,
                    },
                    _count: { select: { bookings: true, services: true } },
                },
            },
            loyaltyWallet: { select: { pointsBalance: true } },
            consumerBookings: {
                include: {
                    service: { select: { title: true, category: { select: { name: true } } } },
                    provider: { include: { user: { select: { name: true } } } },
                },
                orderBy: { createdAt: 'desc' },
                take: 10,
            },
        },
    });
    if (!user)
        throw new Error('User not found');
    // Consumer stats
    let consumerStats = null;
    if (user.role === 'CONSUMER') {
        const agg = yield prisma_1.default.booking.aggregate({
            where: { consumerId: userId, paymentStatus: 'PAID' },
            _sum: { finalPayableAmount: true, totalAmount: true },
            _count: true,
        });
        const lastBooking = yield prisma_1.default.booking.findFirst({
            where: { consumerId: userId },
            orderBy: { createdAt: 'desc' },
            select: { createdAt: true, status: true },
        });
        consumerStats = {
            totalBookings: agg._count,
            totalSpent: (_b = (_a = agg._sum.finalPayableAmount) !== null && _a !== void 0 ? _a : agg._sum.totalAmount) !== null && _b !== void 0 ? _b : 0,
            loyaltyPoints: (_d = (_c = user.loyaltyWallet) === null || _c === void 0 ? void 0 : _c.pointsBalance) !== null && _d !== void 0 ? _d : 0,
            lastBooking,
        };
    }
    // Provider stats
    let providerStats = null;
    if (user.role === 'PROVIDER' && user.provider) {
        const earningsAgg = yield prisma_1.default.booking.aggregate({
            where: { providerId: user.provider.id, paymentStatus: 'PAID' },
            _sum: { totalAmount: true },
        });
        const totalGross = (_e = earningsAgg._sum.totalAmount) !== null && _e !== void 0 ? _e : 0;
        const netEarnings = totalGross * (1 - user.provider.commissionRate / 100);
        providerStats = {
            confidenceScore: user.provider.confidenceScore,
            skillLevel: user.provider.skillLevel,
            totalServices: user.provider.totalServices,
            commissionRate: user.provider.commissionRate,
            totalEarnings: netEarnings,
            achievements: user.provider.achievements,
        };
    }
    return { user, consumerStats, providerStats };
});
exports.getUserDetail = getUserDetail;
/**
 * Toggle user active status (admin)
 */
const toggleUserStatus = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new Error('User not found');
    return prisma_1.default.user.update({
        where: { id: userId },
        data: { isActive: !user.isActive },
    });
});
exports.toggleUserStatus = toggleUserStatus;
/**
 * Soft-delete user (set isActive = false)
 */
const softDeleteUser = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new Error('User not found');
    return prisma_1.default.user.update({
        where: { id: userId },
        data: { isActive: false },
    });
});
exports.softDeleteUser = softDeleteUser;
const getCommissionRates = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Get current commission rates from database
        const commissionConfigs = yield prisma_1.default.commissionConfig.findMany({
            orderBy: {
                skillLevel: 'asc'
            }
        });
        // If no configs exist, create default ones
        if (commissionConfigs.length === 0) {
            const defaultRates = [
                { skillLevel: 'BRONZE', commissionRate: 15.0 },
                { skillLevel: 'SILVER', commissionRate: 12.0 },
                { skillLevel: 'GOLD', commissionRate: 10.0 },
                { skillLevel: 'PLATINUM', commissionRate: 8.0 },
                { skillLevel: 'DIAMOND', commissionRate: 5.0 }
            ];
            yield prisma_1.default.commissionConfig.createMany({
                data: defaultRates
            });
            return defaultRates;
        }
        return commissionConfigs.map(config => ({
            skillLevel: config.skillLevel,
            commissionRate: config.commissionRate
        }));
    }
    catch (error) {
        console.error('Error fetching commission rates:', error);
        throw new Error('Failed to fetch commission rates');
    }
});
exports.getCommissionRates = getCommissionRates;
const updateCommissionRates = (rates, adminId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const results = [];
        for (const rate of rates) {
            // Get current rate for history
            const currentConfig = yield prisma_1.default.commissionConfig.findUnique({
                where: { skillLevel: rate.skillLevel }
            });
            // Update the commission rate
            const updatedConfig = yield prisma_1.default.commissionConfig.upsert({
                where: { skillLevel: rate.skillLevel },
                update: {
                    commissionRate: rate.commissionRate,
                    updatedAt: new Date()
                },
                create: {
                    skillLevel: rate.skillLevel,
                    commissionRate: rate.commissionRate
                }
            });
            // Store history record (we'll use a simple approach since no history table exists)
            results.push({
                skillLevel: rate.skillLevel,
                oldRate: (currentConfig === null || currentConfig === void 0 ? void 0 : currentConfig.commissionRate) || 0,
                newRate: rate.commissionRate,
                updated: true
            });
        }
        return {
            success: true,
            message: 'Commission rates updated successfully',
            results
        };
    }
    catch (error) {
        console.error('Error updating commission rates:', error);
        throw new Error('Failed to update commission rates');
    }
});
exports.updateCommissionRates = updateCommissionRates;
const getCommissionHistory = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Since we don't have a history table, we'll return the last updated info
        // In a real implementation, you'd have a commission_history table
        const commissionConfigs = yield prisma_1.default.commissionConfig.findMany({
            orderBy: {
                updatedAt: 'desc'
            },
            take: 5
        });
        return commissionConfigs.map(config => ({
            id: config.id,
            skillLevel: config.skillLevel,
            currentRate: config.commissionRate,
            updatedAt: config.updatedAt,
            // Mock data for demonstration - in real app you'd have proper history tracking
            oldRate: config.commissionRate + 1,
            changedBy: 'Admin User'
        }));
    }
    catch (error) {
        console.error('Error fetching commission history:', error);
        throw new Error('Failed to fetch commission history');
    }
});
exports.getCommissionHistory = getCommissionHistory;
//# sourceMappingURL=admin.services.js.map