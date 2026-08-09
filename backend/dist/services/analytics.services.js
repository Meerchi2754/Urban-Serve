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
exports.getRecentAlerts = exports.getTopProviders = exports.getTopServices = exports.getBookingsTrend = exports.getRevenueTrend = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
/**
 * Analytics Services
 * Provides data for charts and reports
 */
/**
 * Get revenue trend data
 */
const getRevenueTrend = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (months = 12) {
    const revenueTrend = [];
    for (let i = months - 1; i >= 0; i--) {
        const monthStart = new Date();
        monthStart.setMonth(monthStart.getMonth() - i);
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        const monthBookings = yield prisma_1.default.booking.findMany({
            where: {
                status: 'COMPLETED',
                paymentStatus: 'PAID',
                updatedAt: {
                    gte: monthStart,
                    lt: monthEnd,
                },
            },
            include: {
                provider: {
                    select: {
                        commissionRate: true,
                    },
                },
            },
        });
        const monthRevenue = monthBookings.reduce((sum, booking) => {
            const commission = booking.totalAmount * (booking.provider.commissionRate / 100);
            return sum + commission;
        }, 0);
        revenueTrend.push({
            month: monthStart.toLocaleString('default', { month: 'short' }),
            revenue: Math.round(monthRevenue * 100) / 100,
        });
    }
    return revenueTrend;
});
exports.getRevenueTrend = getRevenueTrend;
/**
 * Get bookings trend data
 */
const getBookingsTrend = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (months = 6) {
    const bookingsTrend = [];
    for (let i = months - 1; i >= 0; i--) {
        const monthStart = new Date();
        monthStart.setMonth(monthStart.getMonth() - i);
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        const monthBookingsCount = yield prisma_1.default.booking.count({
            where: {
                createdAt: {
                    gte: monthStart,
                    lt: monthEnd,
                },
            },
        });
        bookingsTrend.push({
            month: monthStart.toLocaleString('default', { month: 'short' }),
            bookings: monthBookingsCount,
        });
    }
    return bookingsTrend;
});
exports.getBookingsTrend = getBookingsTrend;
/**
 * Get top services by bookings
 */
const getTopServices = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (limit = 5) {
    const topServices = yield prisma_1.default.service.findMany({
        where: {
            isActive: true,
            isApproved: true,
        },
        include: {
            bookings: {
                where: {
                    status: 'COMPLETED',
                },
            },
            _count: {
                select: {
                    bookings: true,
                },
            },
        },
        orderBy: {
            bookings: {
                _count: 'desc',
            },
        },
        take: limit,
    });
    return topServices.map((service) => {
        const revenue = service.bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
        return {
            id: service.id,
            title: service.title,
            bookings: service._count.bookings,
            revenue: Math.round(revenue * 100) / 100,
        };
    });
});
exports.getTopServices = getTopServices;
/**
 * Get top providers by earnings
 */
const getTopProviders = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (limit = 5) {
    const providers = yield prisma_1.default.provider.findMany({
        include: {
            user: {
                select: {
                    name: true,
                },
            },
            bookings: {
                where: {
                    status: 'COMPLETED',
                    paymentStatus: 'PAID',
                },
            },
        },
    });
    const providersWithEarnings = providers.map((provider) => {
        const earnings = provider.bookings.reduce((sum, booking) => {
            const providerEarning = booking.totalAmount * (1 - provider.commissionRate / 100);
            return sum + providerEarning;
        }, 0);
        return {
            id: provider.id,
            name: provider.user.name,
            earnings: Math.round(earnings * 100) / 100,
            rating: provider.confidenceScore,
        };
    });
    return providersWithEarnings
        .sort((a, b) => b.earnings - a.earnings)
        .slice(0, limit);
});
exports.getTopProviders = getTopProviders;
/**
 * Get recent alerts (disputes and flagged providers)
 */
const getRecentAlerts = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (limit = 5) {
    // Get recent disputes
    const recentDisputes = yield prisma_1.default.dispute.findMany({
        where: {
            status: {
                in: ['OPEN', 'UNDER_REVIEW'],
            },
        },
        take: Math.ceil(limit / 2),
        orderBy: {
            createdAt: 'desc',
        },
        include: {
            booking: {
                include: {
                    service: {
                        select: {
                            title: true,
                        },
                    },
                },
            },
        },
    });
    // Get flagged providers
    const flaggedProviders = yield prisma_1.default.flaggedProvider.findMany({
        where: {
            status: 'UNDER_REVIEW',
        },
        take: Math.ceil(limit / 2),
        include: {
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
    const alerts = [
        ...recentDisputes.map((dispute) => ({
            id: dispute.id,
            type: 'dispute',
            message: `Dispute raised for ${dispute.booking.service.title}`,
            timestamp: dispute.createdAt.toISOString(),
            severity: 'high',
        })),
        ...flaggedProviders.map((flagged) => ({
            id: flagged.id,
            type: 'flagged_provider',
            message: `Provider ${flagged.provider.user.name} flagged for quality issues`,
            timestamp: flagged.flaggedAt.toISOString(),
            severity: 'medium',
        })),
    ];
    return alerts
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, limit);
});
exports.getRecentAlerts = getRecentAlerts;
//# sourceMappingURL=analytics.services.js.map