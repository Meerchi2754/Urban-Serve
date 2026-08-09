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
exports.getLeaderboard = exports.getAchievements = exports.getSkillStats = void 0;
const achievement_services_1 = require("../services/achievement.services");
const prisma_1 = __importDefault(require("../config/prisma"));
/**
 * Get provider skill stats
 * GET /api/v1/achievements/skill-stats
 * @access Private (PROVIDER only)
 */
const getSkillStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const stats = yield (0, achievement_services_1.getProviderSkillStats)(provider.id);
        res.status(200).json({
            success: true,
            data: stats,
        });
    }
    catch (error) {
        console.error('Get skill stats error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch skill stats',
        });
    }
});
exports.getSkillStats = getSkillStats;
/**
 * Get provider achievements
 * GET /api/v1/achievements
 * @access Private (PROVIDER only)
 */
const getAchievements = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const achievements = yield (0, achievement_services_1.getProviderAchievements)(provider.id);
        res.status(200).json({
            success: true,
            data: achievements,
        });
    }
    catch (error) {
        console.error('Get achievements error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch achievements',
        });
    }
});
exports.getAchievements = getAchievements;
/**
 * Get monthly leaderboard
 * GET /api/v1/achievements/leaderboard
 * @access Private (PROVIDER only)
 */
const getLeaderboard = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const limit = req.query.limit ? parseInt(req.query.limit) : 10;
        const leaderboard = yield (0, achievement_services_1.getMonthlyLeaderboard)(limit);
        // Get current provider's rank
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        let currentProviderRank = null;
        if (provider) {
            const providerEntry = leaderboard.find((entry) => entry.providerId === provider.id);
            currentProviderRank = providerEntry ? providerEntry.rank : null;
        }
        res.status(200).json({
            success: true,
            data: {
                leaderboard,
                currentProviderRank,
            },
        });
    }
    catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch leaderboard',
        });
    }
});
exports.getLeaderboard = getLeaderboard;
//# sourceMappingURL=achievement.controller.js.map