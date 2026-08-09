"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const subadmin_controller_1 = require("../controller/subadmin.controller");
const router = (0, express_1.Router)();
/**
 * Sub-Admin Routes
 * All routes require authentication and sub-admin or admin role
 */
// Category Management
router.post('/addcategory', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), subadmin_controller_1.addCategoryWithQuestions);
exports.default = router;
//# sourceMappingURL=subadmin.routes.js.map