import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import {
  getProviderSkillStats,
  getProviderAchievements,
  getMonthlyLeaderboard,
} from '../services/achievement.services';
import prisma from '../config/prisma';

/**
 * Get provider skill stats
 * GET /api/v1/achievements/skill-stats
 * @access Private (PROVIDER only)
 */
export const getSkillStats = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const stats = await getProviderSkillStats(provider.id);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    console.error('Get skill stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch skill stats',
    });
  }
};

/**
 * Get provider achievements
 * GET /api/v1/achievements
 * @access Private (PROVIDER only)
 */
export const getAchievements = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const achievements = await getProviderAchievements(provider.id);

    res.status(200).json({
      success: true,
      data: achievements,
    });
  } catch (error: any) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch achievements',
    });
  }
};

/**
 * Get monthly leaderboard
 * GET /api/v1/achievements/leaderboard
 * @access Private (PROVIDER only)
 */
export const getLeaderboard = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const leaderboard = await getMonthlyLeaderboard(limit);

    // Get current provider's rank
    const provider = await prisma.provider.findUnique({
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
  } catch (error: any) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch leaderboard',
    });
  }
};
