import { Router } from 'express';
import { protect } from '../middleware/middleware';
import {
  getSkillStats,
  getAchievements,
  getLeaderboard,
} from '../controller/achievement.controller';

const router = Router();

/**
 * Achievement Routes
 * All routes require authentication and PROVIDER role
 */

router.get('/skill-stats', protect, getSkillStats);
router.get('/', protect, getAchievements);
router.get('/leaderboard', protect, getLeaderboard);

export default router;
