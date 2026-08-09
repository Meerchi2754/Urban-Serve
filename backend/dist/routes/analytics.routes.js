"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const analytics_controller_1 = require("../controller/analytics.controller");
const router = (0, express_1.Router)();
// Revenue and bookings trends
router.get('/revenue', middleware_1.protect, analytics_controller_1.getRevenue);
router.get('/bookings', middleware_1.protect, analytics_controller_1.getBookings);
// Top performers
router.get('/top-services', middleware_1.protect, analytics_controller_1.getTopServicesAnalytics);
router.get('/top-providers', middleware_1.protect, analytics_controller_1.getTopProvidersAnalytics);
// Alerts
router.get('/alerts/recent', middleware_1.protect, analytics_controller_1.getAlerts);
// Admin analytics dashboard
router.get('/admin/revenue', middleware_1.protect, analytics_controller_1.getAdminRevenueAnalytics);
router.get('/admin/users', middleware_1.protect, analytics_controller_1.getAdminUserAnalytics);
router.get('/admin/bookings', middleware_1.protect, analytics_controller_1.getAdminBookingAnalytics);
router.get('/admin/quality', middleware_1.protect, analytics_controller_1.getAdminQualityAnalytics);
router.get('/admin/top-performers', middleware_1.protect, analytics_controller_1.getAdminTopPerformers);
exports.default = router;
//# sourceMappingURL=analytics.routes.js.map