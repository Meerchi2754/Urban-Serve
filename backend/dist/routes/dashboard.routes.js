"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const dashboard_controller_1 = require("../controller/dashboard.controller");
const router = (0, express_1.Router)();
/**
 * Dashboard Routes
 * All routes require authentication
 * Role-specific access is enforced in controllers
 */
// Consumer Dashboard
router.get('/consumer', middleware_1.protect, dashboard_controller_1.getConsumerDashboard);
// Provider Dashboard
router.get('/provider', middleware_1.protect, dashboard_controller_1.getProviderDashboard);
// Sub-Admin Dashboard
router.get('/subadmin', middleware_1.protect, dashboard_controller_1.getSubAdminDashboard);
// Admin Dashboard
router.get('/admin', middleware_1.protect, dashboard_controller_1.getAdminDashboard);
exports.default = router;
//# sourceMappingURL=dashboard.routes.js.map