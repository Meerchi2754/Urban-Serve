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
exports.getAdminDashboardData = exports.getSubAdminDashboardData = exports.getProviderDashboardData = exports.getConsumerDashboardData = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
/**
 * Dashboard Services
 * Provides data aggregation for role-specific dashboards
 */
// ============================================
// CONSUMER DASHBOARD
// ============================================
const getConsumerDashboardData = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    // Get upcoming bookings (next 3)
    const upcomingBookings = yield prisma_1.default.booking.findMany({
        where: {
            consumerId: userId,
            status: {
                in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'],
            },
            scheduledDate: {
                gte: new Date(),
            },
        },
        take: 3,
        orderBy: {
            scheduledDate: 'asc',
        },
        include: {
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
    // Get recent completed bookings (last 5)
    const recentBookings = yield prisma_1.default.booking.findMany({
        where: {
            consumerId: userId,
            status: 'COMPLETED',
        },
        take: 5,
        orderBy: {
            updatedAt: 'desc',
        },
        include: {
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
            qualityAudit: {
                select: {
                    overallRating: true,
                },
            },
        },
    });
    // Get loyalty points
    const loyaltyWallet = yield prisma_1.default.loyaltyWallet.findUnique({
        where: {
            consumerId: userId,
        },
        select: {
            pointsBalance: true,
        },
    });
    // Calculate stats
    const totalBookings = yield prisma_1.default.booking.count({
        where: {
            consumerId: userId,
        },
    });
    return {
        stats: {
            upcomingBookings: upcomingBookings.length,
            totalBookings,
            loyaltyPoints: (loyaltyWallet === null || loyaltyWallet === void 0 ? void 0 : loyaltyWallet.pointsBalance) || 0,
        },
        upcomingBookings: upcomingBookings.map((booking) => ({
            id: booking.id,
            serviceName: booking.service.title,
            providerName: booking.provider.user.name,
            date: booking.scheduledDate.toISOString(),
            time: booking.scheduledTime,
            status: booking.status,
            amount: booking.totalAmount,
        })),
        recentBookings: recentBookings.map((booking) => {
            var _a;
            return ({
                id: booking.id,
                serviceName: booking.service.title,
                providerName: booking.provider.user.name,
                date: booking.updatedAt.toISOString(),
                time: booking.scheduledTime || '',
                status: booking.status,
                amount: booking.totalAmount,
                rating: (_a = booking.qualityAudit) === null || _a === void 0 ? void 0 : _a.overallRating,
            });
        }),
        loyaltyData: {
            totalPoints: (loyaltyWallet === null || loyaltyWallet === void 0 ? void 0 : loyaltyWallet.pointsBalance) || 0,
            recentActivity: [],
        },
    };
});
exports.getConsumerDashboardData = getConsumerDashboardData;
// ============================================
// PROVIDER DASHBOARD
// ============================================
const getProviderDashboardData = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    // Get provider profile
    const provider = yield prisma_1.default.provider.findUnique({
        where: {
            userId,
        },
    });
    if (!provider) {
        throw new Error('Provider profile not found');
    }
    // Get pending booking requests (top 3)
    const pendingRequests = yield prisma_1.default.booking.findMany({
        where: {
            providerId: provider.id,
            status: 'PENDING',
        },
        take: 3,
        orderBy: {
            createdAt: 'desc',
        },
        include: {
            consumer: {
                select: {
                    name: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
        },
    });
    // Get upcoming schedule (next 5 accepted bookings)
    const upcomingSchedule = yield prisma_1.default.booking.findMany({
        where: {
            providerId: provider.id,
            status: {
                in: ['ACCEPTED', 'IN_PROGRESS'],
            },
            scheduledDate: {
                gte: new Date(),
            },
        },
        take: 5,
        orderBy: {
            scheduledDate: 'asc',
        },
        include: {
            consumer: {
                select: {
                    name: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
        },
    });
    // Get recent earnings (last 5 completed bookings)
    const recentEarnings = yield prisma_1.default.booking.findMany({
        where: {
            providerId: provider.id,
            status: 'COMPLETED',
            paymentStatus: 'PAID',
        },
        take: 5,
        orderBy: {
            updatedAt: 'desc',
        },
        include: {
            service: {
                select: {
                    title: true,
                },
            },
        },
    });
    // Calculate monthly earnings (current month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const monthlyBookings = yield prisma_1.default.booking.findMany({
        where: {
            providerId: provider.id,
            status: 'COMPLETED',
            paymentStatus: 'PAID',
            updatedAt: {
                gte: startOfMonth,
            },
        },
        select: {
            totalAmount: true,
        },
    });
    const monthlyEarnings = monthlyBookings.reduce((sum, booking) => {
        const providerEarning = booking.totalAmount * (1 - provider.commissionRate / 100);
        return sum + providerEarning;
    }, 0);
    // Calculate average rating
    const ratingsData = yield prisma_1.default.qualityAudit.findMany({
        where: {
            booking: {
                providerId: provider.id,
            },
        },
        select: {
            overallRating: true,
        },
    });
    const averageRating = ratingsData.length > 0
        ? ratingsData.reduce((sum, audit) => sum + audit.overallRating, 0) / ratingsData.length
        : 0;
    // Get achievements (last 7 days are marked as new)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const achievements = yield prisma_1.default.achievement.findMany({
        where: {
            providerId: provider.id,
        },
        orderBy: {
            earnedAt: 'desc',
        },
    });
    // Calculate skill level progress
    const skillLevelThresholds = {
        BRONZE: { min: 0, max: 50, next: 'SILVER' },
        SILVER: { min: 51, max: 150, next: 'GOLD' },
        GOLD: { min: 151, max: 300, next: 'PLATINUM' },
        PLATINUM: { min: 301, max: 500, next: 'DIAMOND' },
        DIAMOND: { min: 501, max: Infinity, next: 'DIAMOND' },
    };
    const currentThreshold = skillLevelThresholds[provider.skillLevel];
    const nextLevelPoints = currentThreshold.max === Infinity ? provider.totalServices : currentThreshold.max;
    const pointsToNextLevel = currentThreshold.max === Infinity ? 0 : Math.max(0, currentThreshold.max - provider.totalServices);
    return {
        stats: {
            pendingRequests: pendingRequests.length,
            monthlyEarnings: Math.round(monthlyEarnings * 100) / 100,
            averageRating: Math.round(averageRating * 10) / 10,
            totalServices: provider.totalServices,
        },
        skillLevel: {
            currentLevel: provider.skillLevel,
            pointsEarned: provider.totalServices,
            pointsToNextLevel,
            nextLevel: currentThreshold.next,
        },
        pendingRequests: pendingRequests.map((booking) => ({
            id: booking.id,
            consumerName: booking.consumer.name,
            serviceName: booking.service.title,
            date: booking.scheduledDate.toISOString(),
            time: booking.scheduledTime,
            status: booking.status,
            amount: booking.totalAmount,
        })),
        upcomingSchedule: upcomingSchedule.map((booking) => ({
            id: booking.id,
            consumerName: booking.consumer.name,
            serviceName: booking.service.title,
            date: booking.scheduledDate.toISOString(),
            time: booking.scheduledTime,
            status: booking.status,
            amount: booking.totalAmount,
        })),
        recentEarnings: recentEarnings.map((booking) => {
            const providerEarning = booking.totalAmount * (1 - provider.commissionRate / 100);
            return {
                id: booking.id,
                amount: Math.round(providerEarning * 100) / 100,
                serviceName: booking.service.title,
                date: booking.updatedAt.toISOString(),
            };
        }),
        achievements: achievements.map((achievement) => ({
            id: achievement.id,
            type: achievement.type,
            icon: achievement.type.toLowerCase().replace('_', '-'), // Generate icon name from type
            isNew: achievement.earnedAt >= sevenDaysAgo,
        })),
    };
});
exports.getProviderDashboardData = getProviderDashboardData;
// ============================================
// SUB-ADMIN DASHBOARD
// ============================================
const getSubAdminDashboardData = () => __awaiter(void 0, void 0, void 0, function* () {
    // Get pending services (top 5)
    const pendingServices = yield prisma_1.default.service.findMany({
        where: {
            isApproved: false,
            approvalStatus: 'PENDING',
        },
        take: 5,
        orderBy: {
            createdAt: 'desc',
        },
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
            category: {
                select: {
                    name: true,
                },
            },
        },
    });
    // Get recent messages (last 5)
    const recentMessages = yield prisma_1.default.contactMessage.findMany({
        where: {
            status: {
                in: ['NEW', 'IN_PROGRESS'],
            },
        },
        take: 5,
        orderBy: {
            createdAt: 'desc',
        },
    });
    // Calculate stats
    const pendingServicesCount = yield prisma_1.default.service.count({
        where: {
            isApproved: false,
            approvalStatus: 'PENDING',
        },
    });
    const flaggedServicesCount = yield prisma_1.default.service.count({
        where: {
            approvalStatus: 'CHANGES_REQUESTED',
        },
    });
    const newMessagesCount = yield prisma_1.default.contactMessage.count({
        where: {
            status: 'NEW',
        },
    });
    // Get approved today count
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const approvedTodayCount = yield prisma_1.default.service.count({
        where: {
            isApproved: true,
            approvalStatus: 'APPROVED',
            updatedAt: {
                gte: startOfDay,
            },
        },
    });
    return {
        stats: {
            pendingServices: pendingServicesCount,
            flaggedServices: flaggedServicesCount,
            newMessages: newMessagesCount,
            approvedToday: approvedTodayCount,
        },
        pendingServices: pendingServices.map((service) => ({
            id: service.id,
            title: service.title,
            providerName: service.provider.user.name,
            category: service.category.name,
            submissionDate: new Date(service.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            }),
            price: service.basePrice,
            approvalStatus: service.approvalStatus,
        })),
        recentMessages: recentMessages.map((message) => ({
            id: message.id,
            sender: message.name,
            subject: message.subject || 'No Subject',
            preview: message.message.substring(0, 100) + (message.message.length > 100 ? '...' : ''),
            timestamp: new Date(message.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            }),
            isUnread: message.status === 'NEW',
        })),
    };
});
exports.getSubAdminDashboardData = getSubAdminDashboardData;
// ============================================
// ADMIN DASHBOARD
// ============================================
const getAdminDashboardData = () => __awaiter(void 0, void 0, void 0, function* () {
    // Run all stat queries in parallel for better performance
    const [totalUsers, totalProviders, totalBookings, completedBookings, activeServices, openDisputes,] = yield Promise.all([
        prisma_1.default.user.count(),
        prisma_1.default.provider.count(),
        prisma_1.default.booking.count(),
        prisma_1.default.booking.findMany({
            where: {
                status: 'COMPLETED',
                paymentStatus: 'PAID',
            },
            select: {
                totalAmount: true,
                updatedAt: true,
                createdAt: true,
                provider: {
                    select: {
                        commissionRate: true,
                    },
                },
            },
        }),
        prisma_1.default.service.count({
            where: {
                isActive: true,
                isApproved: true,
            },
        }),
        prisma_1.default.dispute.count({
            where: {
                status: {
                    in: ['OPEN', 'UNDER_REVIEW'],
                },
            },
        }),
    ]);
    // Calculate total revenue from completed bookings
    const totalRevenue = completedBookings.reduce((sum, booking) => {
        const commission = booking.totalAmount * (booking.provider.commissionRate / 100);
        return sum + commission;
    }, 0);
    const gmv = completedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
    const platformGrossRevenue = totalRevenue;
    const platformNetRevenue = totalRevenue; // loyaltyDiscountAmount not fetched here, treat gross = net
    // Calculate revenue trend (last 12 months) from already fetched data
    const revenueTrend = [];
    for (let i = 11; i >= 0; i--) {
        const monthStart = new Date();
        monthStart.setMonth(monthStart.getMonth() - i);
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        const monthBookings = completedBookings.filter((booking) => booking.updatedAt >= monthStart && booking.updatedAt < monthEnd);
        const monthRevenue = monthBookings.reduce((sum, booking) => {
            const commission = booking.totalAmount * (booking.provider.commissionRate / 100);
            return sum + commission;
        }, 0);
        revenueTrend.push({
            month: monthStart.toLocaleString('default', { month: 'short' }),
            revenue: Math.round(monthRevenue * 100) / 100,
        });
    }
    // Calculate bookings trend (last 6 months) from already fetched data
    const bookingsTrend = [];
    for (let i = 5; i >= 0; i--) {
        const monthStart = new Date();
        monthStart.setMonth(monthStart.getMonth() - i);
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        const monthBookingsCount = completedBookings.filter((booking) => booking.createdAt >= monthStart && booking.createdAt < monthEnd).length;
        bookingsTrend.push({
            month: monthStart.toLocaleString('default', { month: 'short' }),
            bookings: monthBookingsCount,
        });
    }
    // Run alerts and top data queries in parallel
    const [recentDisputes, flaggedProviders, topServices, providers] = yield Promise.all([
        prisma_1.default.dispute.findMany({
            where: {
                status: {
                    in: ['OPEN', 'UNDER_REVIEW'],
                },
            },
            take: 3,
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
        }),
        prisma_1.default.flaggedProvider.findMany({
            where: {
                status: 'UNDER_REVIEW',
            },
            take: 2,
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
        }),
        prisma_1.default.service.findMany({
            where: {
                isActive: true,
                isApproved: true,
            },
            include: {
                bookings: {
                    where: {
                        status: 'COMPLETED',
                    },
                    select: {
                        totalAmount: true,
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
            take: 5,
        }),
        prisma_1.default.provider.findMany({
            select: {
                id: true,
                commissionRate: true,
                confidenceScore: true,
                skillLevel: true,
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
                    select: {
                        totalAmount: true,
                    },
                },
            },
        }),
    ]);
    const recentAlerts = [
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
    ]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);
    const topServicesData = topServices.map((service) => {
        const revenue = service.bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
        return {
            id: service.id,
            title: service.title,
            bookingsCount: service._count.bookings,
            revenue: Math.round(revenue * 100) / 100,
            trend: 'stable',
        };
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
            photo: '',
            skillLevel: provider.skillLevel,
        };
    });
    const topProviders = providersWithEarnings
        .sort((a, b) => b.earnings - a.earnings)
        .slice(0, 5);
    return {
        stats: {
            totalUsers,
            totalProviders,
            totalBookings,
            totalRevenue: Math.round(totalRevenue * 100) / 100,
            gmv: Math.round(gmv * 100) / 100,
            platformGrossRevenue: Math.round(platformGrossRevenue * 100) / 100,
            platformNetRevenue: Math.round(platformNetRevenue * 100) / 100,
            activeServices,
            openDisputes,
        },
        revenueTrend,
        bookingsTrend,
        recentAlerts,
        topServices: topServicesData,
        topProviders,
    };
});
exports.getAdminDashboardData = getAdminDashboardData;
//# sourceMappingURL=dashboard.services.js.map