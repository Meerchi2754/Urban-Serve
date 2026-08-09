"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCommissionHistory = exports.getCommissionRates = exports.updateCommissionRates = exports.getCommissionUI = exports.deleteUserController = exports.toggleUserController = exports.getUserDetailController = exports.flagDisputeController = exports.refundBookingController = exports.toggleServiceVisibilityController = exports.resolveDisputeController = exports.getDisputes = exports.getStats = exports.updateUser = exports.getUsers = exports.getBookings = exports.rejectServiceController = exports.approveServiceController = exports.getServices = exports.resolveFlagged = exports.getFlagged = exports.updateProvider = exports.getProvider = exports.getProviders = void 0;
const admin_services_1 = require("../services/admin.services");
const service_services_1 = require("../services/service.services");
/**
 * Helper function to safely parse ID from params
 */
const parseIdParam = (param) => {
    if (!param)
        return null;
    const idStr = (Array.isArray(param) ? param[0] : param);
    const id = parseInt(idStr);
    return isNaN(id) ? null : id;
};
/**
 * Get all providers with filters
 * GET /api/v1/admin/providers
 * @access Private (ADMIN, SUB_ADMIN)
 */
const getProviders = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || undefined;
        const skillLevel = req.query.skillLevel || undefined;
        const status = req.query.status || undefined;
        const result = yield (0, admin_services_1.getAllProviders)({ page, limit, search, skillLevel, status });
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error('Get providers error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch providers',
        });
    }
});
exports.getProviders = getProviders;
/**
 * Get provider details
 * GET /api/v1/admin/providers/:id
 * @access Private (ADMIN, SUB_ADMIN)
 */
const getProvider = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const providerIdParam = req.params.id;
        if (!providerIdParam) {
            res.status(400).json({
                success: false,
                message: 'Provider ID is required',
            });
            return;
        }
        const providerIdStr = (Array.isArray(providerIdParam)
            ? providerIdParam[0]
            : providerIdParam);
        const providerId = parseInt(providerIdStr);
        if (isNaN(providerId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid provider ID',
            });
            return;
        }
        const provider = yield (0, admin_services_1.getProviderDetails)(providerId);
        res.status(200).json({
            success: true,
            data: provider,
        });
    }
    catch (error) {
        console.error('Get provider error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to fetch provider',
        });
    }
});
exports.getProvider = getProvider;
/**
 * Update provider status (activate/deactivate)
 * PATCH /api/v1/admin/providers/:id/status
 * @access Private (ADMIN)
 */
const updateProvider = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const providerIdParam = req.params.id;
        if (!providerIdParam) {
            res.status(400).json({
                success: false,
                message: 'Provider ID is required',
            });
            return;
        }
        const providerIdStr = (Array.isArray(providerIdParam)
            ? providerIdParam[0]
            : providerIdParam);
        const providerId = parseInt(providerIdStr);
        const { isActive, reason } = req.body;
        if (isNaN(providerId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid provider ID',
            });
            return;
        }
        const provider = yield (0, admin_services_1.updateProviderStatus)(providerId, isActive, reason);
        res.status(200).json({
            success: true,
            message: `Provider ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: provider,
        });
    }
    catch (error) {
        console.error('Update provider error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update provider',
        });
    }
});
exports.updateProvider = updateProvider;
/**
 * Get flagged providers
 * GET /api/v1/admin/providers/flagged
 * @access Private (ADMIN, SUB_ADMIN)
 */
const getFlagged = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const result = yield (0, admin_services_1.getFlaggedProviders)({ page, limit, status });
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error('Get flagged providers error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch flagged providers',
        });
    }
});
exports.getFlagged = getFlagged;
/**
 * Resolve flagged provider
 * POST /api/v1/admin/providers/:id/resolve
 * @access Private (ADMIN)
 */
const resolveFlagged = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const providerId = parseIdParam(req.params.id);
        const { action, notes } = req.body;
        if (!providerId) {
            res.status(400).json({
                success: false,
                message: 'Invalid provider ID',
            });
            return;
        }
        const result = yield (0, admin_services_1.resolveFlaggedProvider)(providerId, action, notes, req.user.userId);
        res.status(200).json({
            success: true,
            message: 'Flagged provider resolved successfully',
            data: result,
        });
    }
    catch (error) {
        console.error('Resolve flagged provider error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to resolve flagged provider',
        });
    }
});
exports.resolveFlagged = resolveFlagged;
/**
 * Get all services with filters
 * GET /api/v1/admin/services
 * @access Private (ADMIN, SUB_ADMIN)
 */
const getServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search;
        const approvalStatus = req.query.approvalStatus;
        const categoryIdParam = req.query.categoryId;
        const filters = { page, limit, search, approvalStatus };
        if (categoryIdParam) {
            const categoryId = parseInt(categoryIdParam);
            if (!isNaN(categoryId)) {
                filters.categoryId = categoryId;
            }
        }
        const result = yield (0, admin_services_1.getAllServices)(filters);
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error('Get services error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch services',
        });
    }
});
exports.getServices = getServices;
/**
 * Approve service
 * POST /api/v1/admin/services/:id/approve
 * @access Private (ADMIN, SUB_ADMIN)
 */
const approveServiceController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const serviceId = parseIdParam(req.params.id);
        if (!serviceId) {
            res.status(400).json({
                success: false,
                message: 'Invalid service ID',
            });
            return;
        }
        const service = yield (0, admin_services_1.approveService)(serviceId, req.user.userId);
        res.status(200).json({
            success: true,
            message: 'Service approved successfully',
            data: service,
        });
    }
    catch (error) {
        console.error('Approve service error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to approve service',
        });
    }
});
exports.approveServiceController = approveServiceController;
/**
 * Reject service
 * POST /api/v1/admin/services/:id/reject
 * @access Private (ADMIN, SUB_ADMIN)
 */
const rejectServiceController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const serviceId = parseIdParam(req.params.id);
        const { reason } = req.body;
        if (!serviceId) {
            res.status(400).json({
                success: false,
                message: 'Invalid service ID',
            });
            return;
        }
        if (!reason) {
            res.status(400).json({
                success: false,
                message: 'Rejection reason is required',
            });
            return;
        }
        const service = yield (0, admin_services_1.rejectService)(serviceId, reason, req.user.userId);
        res.status(200).json({
            success: true,
            message: 'Service rejected successfully',
            data: service,
        });
    }
    catch (error) {
        console.error('Reject service error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to reject service',
        });
    }
});
exports.rejectServiceController = rejectServiceController;
/**
 * Get all bookings
 * GET /api/v1/admin/bookings
 * @access Private (ADMIN, SUB_ADMIN)
 */
const getBookings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status || undefined;
        const search = req.query.search || undefined;
        const result = yield (0, admin_services_1.getAllBookings)({ page, limit, status, search });
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch bookings',
        });
    }
});
exports.getBookings = getBookings;
/**
 * Get all users
 * GET /api/v1/admin/users
 * @access Private (ADMIN)
 */
const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || undefined;
        const role = req.query.role || undefined;
        const result = yield (0, admin_services_1.getAllUsers)({ page, limit, search, role });
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch users',
        });
    }
});
exports.getUsers = getUsers;
/**
 * Update user status
 * PATCH /api/v1/admin/users/:id/status
 * @access Private (ADMIN)
 */
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const userId = parseIdParam(req.params.id);
        const { isActive, reason } = req.body;
        if (!userId) {
            res.status(400).json({
                success: false,
                message: 'Invalid user ID',
            });
            return;
        }
        const user = yield (0, admin_services_1.updateUserStatus)(userId, isActive, reason);
        res.status(200).json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: user,
        });
    }
    catch (error) {
        console.error('Update user error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update user',
        });
    }
});
exports.updateUser = updateUser;
/**
 * Get system statistics
 * GET /api/v1/admin/stats
 * @access Private (ADMIN)
 */
const getStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const stats = yield (0, admin_services_1.getSystemStats)();
        res.status(200).json({
            success: true,
            data: stats,
        });
    }
    catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch statistics',
        });
    }
});
exports.getStats = getStats;
/**
 * Get disputes list
 * GET /api/v1/admin/disputes
 * @access Private (ADMIN, SUB_ADMIN)
 */
const getDisputes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const result = yield (0, admin_services_1.getDisputesList)({ page, limit, status });
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error('Get disputes error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch disputes',
        });
    }
});
exports.getDisputes = getDisputes;
/**
 * Resolve dispute
 * POST /api/v1/admin/disputes/:id/resolve
 * @access Private (ADMIN, SUB_ADMIN)
 */
const resolveDisputeController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin or Sub-Admin role required.',
            });
            return;
        }
        const disputeIdParam = req.params.id;
        if (!disputeIdParam) {
            res.status(400).json({
                success: false,
                message: 'Dispute ID is required',
            });
            return;
        }
        const disputeIdStr = Array.isArray(disputeIdParam)
            ? disputeIdParam[0]
            : disputeIdParam;
        const disputeId = parseInt(disputeIdStr);
        const { resolution, action } = req.body;
        if (isNaN(disputeId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid dispute ID',
            });
            return;
        }
        if (!resolution) {
            res.status(400).json({
                success: false,
                message: 'Resolution is required',
            });
            return;
        }
        const dispute = yield (0, admin_services_1.resolveDispute)(disputeId, resolution, action, req.user.userId);
        res.status(200).json({
            success: true,
            message: 'Dispute resolved successfully',
            data: dispute,
        });
    }
    catch (error) {
        console.error('Resolve dispute error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to resolve dispute',
        });
    }
});
exports.resolveDisputeController = resolveDisputeController;
/**
 * Toggle service visibility (active/inactive)
 * PATCH /api/v1/admin/services/:id/toggle-visibility
 * @access Private (ADMIN, SUB_ADMIN)
 */
const toggleServiceVisibilityController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
            res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
            return;
        }
        const serviceId = parseIdParam(req.params.id);
        if (!serviceId) {
            res.status(400).json({ success: false, message: 'Invalid service ID' });
            return;
        }
        const service = yield (0, service_services_1.adminToggleServiceVisibility)(serviceId);
        res.status(200).json({
            success: true,
            message: `Service is now ${service.isActive ? 'visible' : 'hidden'}`,
            data: service,
        });
    }
    catch (error) {
        console.error('Toggle service visibility error:', error);
        res.status(400).json({ success: false, message: error.message || 'Failed to toggle service visibility' });
    }
});
exports.toggleServiceVisibilityController = toggleServiceVisibilityController;
/**
 * Refund a booking
 * POST /api/v1/admin/bookings/:id/refund
 * @access Private (ADMIN)
 */
const refundBookingController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
            return;
        }
        const bookingId = parseIdParam(req.params.id);
        if (!bookingId) {
            res.status(400).json({ success: false, message: 'Invalid booking ID' });
            return;
        }
        const { refundAmount, reason } = req.body;
        if (!refundAmount || !reason) {
            res.status(400).json({ success: false, message: 'refundAmount and reason are required' });
            return;
        }
        const { PaymentService } = yield Promise.resolve().then(() => __importStar(require('../services/payment.services')));
        const result = yield PaymentService.processRefund(bookingId, refundAmount, reason, req.user.userId);
        res.status(200).json({ success: true, message: 'Refund processed successfully', data: result });
    }
    catch (error) {
        console.error('Refund booking error:', error);
        res.status(400).json({ success: false, message: error.message || 'Failed to process refund' });
    }
});
exports.refundBookingController = refundBookingController;
/**
 * Flag a booking as disputed
 * PATCH /api/v1/admin/bookings/:id/flag-dispute
 * @access Private (ADMIN)
 */
const flagDisputeController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
            return;
        }
        const bookingId = parseIdParam(req.params.id);
        if (!bookingId) {
            res.status(400).json({ success: false, message: 'Invalid booking ID' });
            return;
        }
        const { reason } = req.body;
        const prisma = (yield Promise.resolve().then(() => __importStar(require('../config/prisma')))).default;
        // Update booking status to DISPUTED
        const booking = yield prisma.booking.update({
            where: { id: bookingId },
            data: { status: 'DISPUTED' },
        });
        // Create or update dispute record
        yield prisma.dispute.upsert({
            where: { bookingId },
            create: {
                bookingId,
                raisedBy: req.user.userId,
                reason: reason || 'Flagged by admin',
                status: 'OPEN',
            },
            update: {
                status: 'OPEN',
                reason: reason || 'Flagged by admin',
            },
        });
        res.status(200).json({ success: true, message: 'Booking flagged as disputed', data: booking });
    }
    catch (error) {
        console.error('Flag dispute error:', error);
        res.status(400).json({ success: false, message: error.message || 'Failed to flag dispute' });
    }
});
exports.flagDisputeController = flagDisputeController;
/**
 * GET /api/v1/admin/users/:id/detail
 */
const getUserDetailController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({ success: false, message: 'Access denied.' });
            return;
        }
        const userId = parseIdParam(req.params.id);
        if (!userId) {
            res.status(400).json({ success: false, message: 'Invalid user ID' });
            return;
        }
        const data = yield (0, admin_services_1.getUserDetail)(userId);
        res.status(200).json({ success: true, data });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message || 'Failed to fetch user detail' });
    }
});
exports.getUserDetailController = getUserDetailController;
/**
 * PATCH /api/v1/admin/users/:id/toggle
 */
const toggleUserController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({ success: false, message: 'Access denied.' });
            return;
        }
        const userId = parseIdParam(req.params.id);
        if (!userId) {
            res.status(400).json({ success: false, message: 'Invalid user ID' });
            return;
        }
        const user = yield (0, admin_services_1.toggleUserStatus)(userId);
        res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, data: user });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message || 'Failed to toggle user' });
    }
});
exports.toggleUserController = toggleUserController;
/**
 * DELETE /api/v1/admin/users/:id  (soft delete — sets isActive = false)
 */
const deleteUserController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            res.status(403).json({ success: false, message: 'Access denied.' });
            return;
        }
        const userId = parseIdParam(req.params.id);
        if (!userId) {
            res.status(400).json({ success: false, message: 'Invalid user ID' });
            return;
        }
        yield (0, admin_services_1.softDeleteUser)(userId);
        res.status(200).json({ success: true, message: 'User account deactivated' });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message || 'Failed to delete user' });
    }
});
exports.deleteUserController = deleteUserController;
// ============================================
// COMMISSION MANAGEMENT
// ============================================
const getCommissionUI = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { getCommissionRates, getCommissionHistory } = yield Promise.resolve().then(() => __importStar(require('../services/admin.services')));
        const [rates, history] = yield Promise.all([
            getCommissionRates(),
            getCommissionHistory()
        ]);
        // Return HTML interface
        const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Commission Management - Urban Rozgar Admin</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background-color: #f5f5f5;
                padding: 20px;
                line-height: 1.6;
            }
            
            .container {
                max-width: 1200px;
                margin: 0 auto;
                background: white;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                overflow: hidden;
            }
            
            .header {
                background: #2563eb;
                color: white;
                padding: 20px;
                text-align: center;
            }
            
            .warning-banner {
                background: #fef3c7;
                border: 1px solid #f59e0b;
                color: #92400e;
                padding: 15px;
                margin: 20px;
                border-radius: 6px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .warning-icon {
                font-size: 20px;
            }
            
            .content {
                padding: 20px;
            }
            
            .section {
                margin-bottom: 30px;
            }
            
            .section-title {
                font-size: 18px;
                font-weight: 600;
                margin-bottom: 15px;
                color: #374151;
                border-bottom: 2px solid #e5e7eb;
                padding-bottom: 8px;
            }
            
            .commission-form {
                background: #f9fafb;
                border-radius: 6px;
                padding: 20px;
            }
            
            .form-row {
                display: grid;
                grid-template-columns: 150px 1fr 120px;
                gap: 15px;
                align-items: center;
                padding: 12px 0;
                border-bottom: 1px solid #e5e7eb;
            }
            
            .form-row:last-child {
                border-bottom: none;
            }
            
            .skill-level {
                font-weight: 600;
                color: #374151;
            }
            
            .skill-level.bronze { color: #cd7f32; }
            .skill-level.silver { color: #c0c0c0; }
            .skill-level.gold { color: #ffd700; }
            .skill-level.platinum { color: #e5e4e2; }
            .skill-level.diamond { color: #b9f2ff; }
            
            .rate-input {
                padding: 8px 12px;
                border: 1px solid #d1d5db;
                border-radius: 4px;
                font-size: 14px;
                width: 100%;
            }
            
            .rate-input:focus {
                outline: none;
                border-color: #2563eb;
                box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
            }
            
            .current-rate {
                font-size: 14px;
                color: #6b7280;
                text-align: right;
            }
            
            .save-button {
                background: #2563eb;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                margin-top: 20px;
                transition: background-color 0.2s;
            }
            
            .save-button:hover {
                background: #1d4ed8;
            }
            
            .save-button:disabled {
                background: #9ca3af;
                cursor: not-allowed;
            }
            
            .history-table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
            }
            
            .history-table th,
            .history-table td {
                padding: 12px;
                text-align: left;
                border-bottom: 1px solid #e5e7eb;
            }
            
            .history-table th {
                background: #f9fafb;
                font-weight: 600;
                color: #374151;
            }
            
            .rate-change {
                font-family: monospace;
                font-size: 14px;
            }
            
            .rate-change.increase {
                color: #dc2626;
            }
            
            .rate-change.decrease {
                color: #16a34a;
            }
            
            .message {
                padding: 15px;
                border-radius: 6px;
                margin: 20px 0;
                display: none;
            }
            
            .message.success {
                background: #dcfce7;
                border: 1px solid #16a34a;
                color: #166534;
            }
            
            .message.error {
                background: #fef2f2;
                border: 1px solid #dc2626;
                color: #991b1b;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Commission Rate Management</h1>
                <p>Manage commission rates for different skill levels</p>
            </div>
            
            <div class="warning-banner">
                <span class="warning-icon">⚠️</span>
                <span>Changing rates will apply to all future bookings. Existing bookings are not affected.</span>
            </div>
            
            <div class="content">
                <div id="message" class="message"></div>
                
                <div class="section">
                    <h2 class="section-title">Commission Rates</h2>
                    <form id="commissionForm" class="commission-form">
                        ${rates.map(rate => `
                            <div class="form-row">
                                <div class="skill-level ${rate.skillLevel.toLowerCase()}">${rate.skillLevel}</div>
                                <div>
                                    <input 
                                        type="number" 
                                        class="rate-input" 
                                        name="${rate.skillLevel}" 
                                        value="${rate.commissionRate}" 
                                        min="0" 
                                        max="100" 
                                        step="0.1"
                                        placeholder="Enter rate %"
                                    />
                                </div>
                                <div class="current-rate">Current: ${rate.commissionRate}%</div>
                            </div>
                        `).join('')}
                        
                        <button type="submit" class="save-button" id="saveButton">
                            Save All Changes
                        </button>
                    </form>
                </div>
                
                <div class="section">
                    <h2 class="section-title">Recent Changes</h2>
                    <table class="history-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Skill Level</th>
                                <th>Rate Change</th>
                                <th>Changed By</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${history.map(record => `
                                <tr>
                                    <td>${new Date(record.updatedAt).toLocaleDateString()}</td>
                                    <td class="skill-level ${record.skillLevel.toLowerCase()}">${record.skillLevel}</td>
                                    <td class="rate-change ${record.oldRate > record.currentRate ? 'decrease' : 'increase'}">
                                        ${record.oldRate}% → ${record.currentRate}%
                                    </td>
                                    <td>${record.changedBy}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        
        <script>
            document.getElementById('commissionForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const saveButton = document.getElementById('saveButton');
                const messageDiv = document.getElementById('message');
                
                saveButton.disabled = true;
                saveButton.textContent = 'Saving...';
                
                const formData = new FormData(e.target);
                const rates = [];
                
                for (const [skillLevel, rate] of formData.entries()) {
                    rates.push({
                        skillLevel,
                        commissionRate: parseFloat(rate)
                    });
                }
                
                try {
                    const response = await fetch('/admin/commission/update', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ rates })
                    });
                    
                    const result = await response.json();
                    
                    if (response.ok) {
                        messageDiv.className = 'message success';
                        messageDiv.textContent = result.message;
                        messageDiv.style.display = 'block';
                        
                        // Refresh page after 2 seconds to show updated data
                        setTimeout(() => {
                            window.location.reload();
                        }, 2000);
                    } else {
                        throw new Error(result.message || 'Failed to update rates');
                    }
                } catch (error) {
                    messageDiv.className = 'message error';
                    messageDiv.textContent = 'Error: ' + error.message;
                    messageDiv.style.display = 'block';
                } finally {
                    saveButton.disabled = false;
                    saveButton.textContent = 'Save All Changes';
                }
            });
        </script>
    </body>
    </html>
    `;
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    }
    catch (error) {
        console.error('Error loading commission UI:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to load commission management interface'
        });
    }
});
exports.getCommissionUI = getCommissionUI;
const updateCommissionRates = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { rates } = req.body;
        const adminId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
        if (!rates || !Array.isArray(rates)) {
            res.status(400).json({
                success: false,
                message: 'Invalid rates data provided'
            });
            return;
        }
        // Validate rates
        for (const rate of rates) {
            if (!rate.skillLevel || typeof rate.commissionRate !== 'number') {
                res.status(400).json({
                    success: false,
                    message: 'Invalid rate format'
                });
                return;
            }
            if (rate.commissionRate < 0 || rate.commissionRate > 100) {
                res.status(400).json({
                    success: false,
                    message: 'Commission rate must be between 0 and 100'
                });
                return;
            }
        }
        const { updateCommissionRates: updateRates } = yield Promise.resolve().then(() => __importStar(require('../services/admin.services')));
        const result = yield updateRates(rates, adminId);
        res.json(result);
    }
    catch (error) {
        console.error('Error updating commission rates:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update commission rates'
        });
    }
});
exports.updateCommissionRates = updateCommissionRates;
const getCommissionRates = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { getCommissionRates: getRates } = yield Promise.resolve().then(() => __importStar(require('../services/admin.services')));
        const rates = yield getRates();
        res.json({
            success: true,
            data: rates
        });
    }
    catch (error) {
        console.error('Error fetching commission rates:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch commission rates'
        });
    }
});
exports.getCommissionRates = getCommissionRates;
const getCommissionHistory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { getCommissionHistory: getHistory } = yield Promise.resolve().then(() => __importStar(require('../services/admin.services')));
        const history = yield getHistory();
        res.json({
            success: true,
            data: history
        });
    }
    catch (error) {
        console.error('Error fetching commission history:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch commission history'
        });
    }
});
exports.getCommissionHistory = getCommissionHistory;
//# sourceMappingURL=admin.controller.js.map