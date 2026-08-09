"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const admin_controller_1 = require("../controller/admin.controller");
const router = (0, express_1.Router)();
/**
 * Admin Routes
 * All routes require authentication and admin/sub-admin role
 */
// Provider Management
router.get('/providers', middleware_1.protect, admin_controller_1.getProviders);
router.get('/providers/flagged', middleware_1.protect, admin_controller_1.getFlagged);
router.get('/providers/:id', middleware_1.protect, admin_controller_1.getProvider);
router.patch('/providers/:id/status', middleware_1.protect, admin_controller_1.updateProvider);
router.post('/providers/:id/resolve', middleware_1.protect, admin_controller_1.resolveFlagged);
// Service Management
router.get('/services', middleware_1.protect, admin_controller_1.getServices);
router.post('/services/:id/approve', middleware_1.protect, admin_controller_1.approveServiceController);
router.post('/services/:id/reject', middleware_1.protect, admin_controller_1.rejectServiceController);
router.patch('/services/:id/toggle-visibility', middleware_1.protect, admin_controller_1.toggleServiceVisibilityController);
// Booking Management
router.get('/bookings', middleware_1.protect, admin_controller_1.getBookings);
router.post('/bookings/:id/refund', middleware_1.protect, admin_controller_1.refundBookingController);
router.patch('/bookings/:id/flag-dispute', middleware_1.protect, admin_controller_1.flagDisputeController);
// User Management
router.get('/users', middleware_1.protect, admin_controller_1.getUsers);
router.get('/users/:id/detail', middleware_1.protect, admin_controller_1.getUserDetailController);
router.patch('/users/:id/toggle', middleware_1.protect, admin_controller_1.toggleUserController);
router.patch('/users/:id/status', middleware_1.protect, admin_controller_1.updateUser);
router.delete('/users/:id', middleware_1.protect, admin_controller_1.deleteUserController);
// System Statistics
router.get('/stats', middleware_1.protect, admin_controller_1.getStats);
// Dispute Management
router.get('/disputes', middleware_1.protect, admin_controller_1.getDisputes);
router.post('/disputes/:id/resolve', middleware_1.protect, admin_controller_1.resolveDisputeController);
// Commission Management
router.get('/commissionUI', middleware_1.protect, admin_controller_1.getCommissionUI);
router.get('/commission/rates', middleware_1.protect, admin_controller_1.getCommissionRates);
router.get('/commission/history', middleware_1.protect, admin_controller_1.getCommissionHistory);
router.post('/commission/update', middleware_1.protect, admin_controller_1.updateCommissionRates);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map