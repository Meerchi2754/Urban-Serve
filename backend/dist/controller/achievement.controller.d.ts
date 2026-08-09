import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Get provider skill stats
 * GET /api/v1/achievements/skill-stats
 * @access Private (PROVIDER only)
 */
export declare const getSkillStats: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get provider achievements
 * GET /api/v1/achievements
 * @access Private (PROVIDER only)
 */
export declare const getAchievements: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get monthly leaderboard
 * GET /api/v1/achievements/leaderboard
 * @access Private (PROVIDER only)
 */
export declare const getLeaderboard: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=achievement.controller.d.ts.map