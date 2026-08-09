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
exports.getMonthlyLeaderboard = exports.getProviderAchievements = exports.getProviderSkillStats = exports.calculateProgress = exports.calculateSkillLevel = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
// Skill level thresholds
const SKILL_LEVELS = [
    { level: 1, name: 'Novice', minServices: 0, maxServices: 9 },
    { level: 2, name: 'Apprentice', minServices: 10, maxServices: 24 },
    { level: 3, name: 'Professional', minServices: 25, maxServices: 49 },
    { level: 4, name: 'Expert', minServices: 50, maxServices: 99 },
    { level: 5, name: 'Master', minServices: 100, maxServices: Infinity },
];
// Achievement definitions
const ACHIEVEMENTS = [
    {
        id: 'first_service',
        name: 'First Service',
        description: 'Complete your first service',
        icon: '🎯',
        requirement: 1,
    },
    {
        id: 'ten_services',
        name: '10 Services',
        description: 'Complete 10 services',
        icon: '⭐',
        requirement: 10,
    },
    {
        id: 'fifty_services',
        name: '50 Services',
        description: 'Complete 50 services',
        icon: '🏆',
        requirement: 50,
    },
    {
        id: 'five_star_streak',
        name: '5-Star Streak',
        description: 'Get 5 consecutive 5-star ratings',
        icon: '🌟',
        requirement: 5,
    },
    {
        id: 'zero_cancellations',
        name: 'Zero Cancellations',
        description: 'Complete 20 services without cancellation',
        icon: '💎',
        requirement: 20,
    },
];
/**
 * Calculate provider skill level based on completed services
 */
const calculateSkillLevel = (completedServices) => {
    const level = SKILL_LEVELS.find((l) => completedServices >= l.minServices && completedServices <= l.maxServices);
    return level !== null && level !== void 0 ? level : SKILL_LEVELS[0];
};
exports.calculateSkillLevel = calculateSkillLevel;
/**
 * Calculate progress to next level
 */
const calculateProgress = (completedServices) => {
    const currentLevel = (0, exports.calculateSkillLevel)(completedServices);
    if (!currentLevel)
        return 0;
    const nextLevel = SKILL_LEVELS.find((l) => l.level === currentLevel.level + 1);
    if (!nextLevel) {
        return 100; // Max level reached
    }
    const servicesInCurrentLevel = completedServices - currentLevel.minServices;
    const servicesNeededForNextLevel = nextLevel.minServices - currentLevel.minServices;
    const progress = (servicesInCurrentLevel / servicesNeededForNextLevel) * 100;
    return Math.min(Math.round(progress), 100);
};
exports.calculateProgress = calculateProgress;
/**
 * Get provider skill stats
 */
const getProviderSkillStats = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    // Get completed bookings count
    const completedBookings = yield prisma_1.default.booking.count({
        where: {
            providerId,
            status: 'COMPLETED',
        },
    });
    // Get average rating
    const audits = yield prisma_1.default.qualityAudit.findMany({
        where: {
            booking: {
                providerId,
            },
        },
        select: {
            overallRating: true,
        },
    });
    const averageRating = audits.length > 0
        ? audits.reduce((sum, audit) => sum + audit.overallRating, 0) / audits.length
        : 0;
    // Calculate skill level and progress
    const currentLevel = (0, exports.calculateSkillLevel)(completedBookings);
    if (!currentLevel) {
        throw new Error('Failed to calculate skill level');
    }
    const progress = (0, exports.calculateProgress)(completedBookings);
    const nextLevel = SKILL_LEVELS.find((l) => l.level === currentLevel.level + 1);
    return {
        completedServices: completedBookings,
        averageRating: Math.round(averageRating * 10) / 10,
        currentLevel: {
            level: currentLevel.level,
            name: currentLevel.name,
            minServices: currentLevel.minServices,
            maxServices: currentLevel.maxServices === Infinity ? null : currentLevel.maxServices,
        },
        nextLevel: nextLevel
            ? {
                level: nextLevel.level,
                name: nextLevel.name,
                servicesRequired: nextLevel.minServices,
            }
            : null,
        progress,
        servicesUntilNextLevel: nextLevel ? nextLevel.minServices - completedBookings : 0,
    };
});
exports.getProviderSkillStats = getProviderSkillStats;
/**
 * Check and return unlocked achievements
 */
const getProviderAchievements = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    // Get completed bookings
    const completedBookings = yield prisma_1.default.booking.count({
        where: {
            providerId,
            status: 'COMPLETED',
        },
    });
    // Get recent audits for streak calculation
    const recentAudits = yield prisma_1.default.qualityAudit.findMany({
        where: {
            booking: {
                providerId,
            },
        },
        orderBy: {
            createdAt: 'desc',
        },
        take: 5,
        select: {
            overallRating: true,
        },
    });
    // Check for 5-star streak
    const hasFiveStarStreak = recentAudits.length >= 5 && recentAudits.every((audit) => audit.overallRating === 5);
    // Get cancelled bookings count
    const cancelledBookings = yield prisma_1.default.booking.count({
        where: {
            providerId,
            status: {
                in: ['CANCELLED', 'REJECTED'],
            },
        },
    });
    // Check achievements
    const unlockedAchievements = ACHIEVEMENTS.map((achievement) => {
        let unlocked = false;
        switch (achievement.id) {
            case 'first_service':
                unlocked = completedBookings >= 1;
                break;
            case 'ten_services':
                unlocked = completedBookings >= 10;
                break;
            case 'fifty_services':
                unlocked = completedBookings >= 50;
                break;
            case 'five_star_streak':
                unlocked = hasFiveStarStreak;
                break;
            case 'zero_cancellations':
                unlocked = completedBookings >= 20 && cancelledBookings === 0;
                break;
        }
        return Object.assign(Object.assign({}, achievement), { unlocked, unlockedAt: unlocked ? new Date().toISOString() : null });
    });
    return unlockedAchievements;
});
exports.getProviderAchievements = getProviderAchievements;
/**
 * Get monthly leaderboard
 */
const getMonthlyLeaderboard = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (limit = 10) {
    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);
    // Get providers with completed bookings this month
    const providers = yield prisma_1.default.provider.findMany({
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                },
            },
            bookings: {
                where: {
                    status: 'COMPLETED',
                    createdAt: {
                        gte: startOfMonth,
                        lte: endOfMonth,
                    },
                },
                include: {
                    qualityAudit: {
                        select: {
                            overallRating: true,
                        },
                    },
                },
            },
        },
    });
    // Calculate scores and sort
    const leaderboard = providers
        .map((provider) => {
        const completedThisMonth = provider.bookings.length;
        const ratings = provider.bookings
            .filter((b) => b.qualityAudit)
            .map((b) => b.qualityAudit.overallRating);
        const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : 0;
        // Score = completed services * 10 + average rating * 20
        const score = completedThisMonth * 10 + averageRating * 20;
        return {
            providerId: provider.id,
            providerName: provider.user.name,
            profilePhoto: null,
            completedServices: completedThisMonth,
            averageRating: Math.round(averageRating * 10) / 10,
            score: Math.round(score),
        };
    })
        .filter((p) => p.completedServices > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((provider, index) => (Object.assign(Object.assign({}, provider), { rank: index + 1 })));
    return leaderboard;
});
exports.getMonthlyLeaderboard = getMonthlyLeaderboard;
//# sourceMappingURL=achievement.services.js.map