"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const achievement_controller_1 = require("../controller/achievement.controller");
const router = (0, express_1.Router)();
/**
 * Achievement Routes
 * All routes require authentication and PROVIDER role
 */
router.get('/skill-stats', middleware_1.protect, achievement_controller_1.getSkillStats);
router.get('/', middleware_1.protect, achievement_controller_1.getAchievements);
router.get('/leaderboard', middleware_1.protect, achievement_controller_1.getLeaderboard);
exports.default = router;
//# sourceMappingURL=achievement.routes.js.map