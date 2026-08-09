"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const subadmin_controller_1 = require("../controller/subadmin.controller");
const admin_controller_1 = require("../controller/admin.controller");
const router = (0, express_1.Router)();
/**
 * Sub-Admin Routes
 * All routes require authentication and sub-admin or admin role
 */
// Category Management with Questions
router.post('/categories/with-questions', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), subadmin_controller_1.addCategoryWithQuestions);
// Individual Question Management
router.post('/categories/:categoryId/questions', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), subadmin_controller_1.addQuestionToCategory);
router.put('/categories/:categoryId/questions/:step', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), subadmin_controller_1.updateCategoryQuestion);
router.delete('/categories/:categoryId/questions/:step', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), subadmin_controller_1.deleteCategoryQuestion);
// Dispute Management
router.get('/disputes', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), admin_controller_1.getDisputes);
router.post('/disputes/:id/resolve', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), admin_controller_1.resolveDisputeController);
exports.default = router;
//# sourceMappingURL=subadmin.routes.js.map