"use strict";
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
exports.getAdminTopPerformers = exports.getAdminQualityAnalytics = exports.getAdminBookingAnalytics = exports.getAdminUserAnalytics = exports.getAdminRevenueAnalytics = exports.getAlerts = exports.getTopProvidersAnalytics = exports.getTopServicesAnalytics = exports.getBookings = exports.getRevenue = void 0;
const analytics_services_1 = require("../services/analytics.services");
/**
 * Get revenue trend
 * GET /api/v1/analytics/revenue
 * @access Private (ADMIN only)
 */
const getRevenue = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const months = req.query.months ? parseInt(req.query.months) : 12;
        const revenueTrend = yield (0, analytics_services_1.getRevenueTrend)(months);
        res.status(200).json({
            success: true,
            data: revenueTrend,
        });
    }
    catch (error) {
        console.error('Get revenue trend error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch revenue trend',
        });
    }
});
exports.getRevenue = getRevenue;
/**
 * Get bookings trend
 * GET /api/v1/analytics/bookings
 * @access Private (ADMIN only)
 */
const getBookings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const months = req.query.months ? parseInt(req.query.months) : 6;
        const bookingsTrend = yield (0, analytics_services_1.getBookingsTrend)(months);
        res.status(200).json({
            success: true,
            data: bookingsTrend,
        });
    }
    catch (error) {
        console.error('Get bookings trend error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch bookings trend',
        });
    }
});
exports.getBookings = getBookings;
/**
 * Get top services
 * GET /api/v1/analytics/top-services
 * @access Private (ADMIN only)
 */
const getTopServicesAnalytics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const limit = req.query.limit ? parseInt(req.query.limit) : 5;
        const topServices = yield (0, analytics_services_1.getTopServices)(limit);
        res.status(200).json({
            success: true,
            data: topServices,
        });
    }
    catch (error) {
        console.error('Get top services error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch top services',
        });
    }
});
exports.getTopServicesAnalytics = getTopServicesAnalytics;
/**
 * Get top providers
 * GET /api/v1/analytics/top-providers
 * @access Private (ADMIN only)
 */
const getTopProvidersAnalytics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const limit = req.query.limit ? parseInt(req.query.limit) : 5;
        const topProviders = yield (0, analytics_services_1.getTopProviders)(limit);
        res.status(200).json({
            success: true,
            data: topProviders,
        });
    }
    catch (error) {
        console.error('Get top providers error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch top providers',
        });
    }
});
exports.getTopProvidersAnalytics = getTopProvidersAnalytics;
/**
 * Get recent alerts
 * GET /api/v1/alerts/recent
 * @access Private (ADMIN only)
 */
const getAlerts = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.',
            });
            return;
        }
        const limit = req.query.limit ? parseInt(req.query.limit) : 5;
        const alerts = yield (0, analytics_services_1.getRecentAlerts)(limit);
        res.status(200).json({
            success: true,
            data: alerts,
        });
    }
    catch (error) {
        console.error('Get alerts error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch alerts',
        });
    }
});
exports.getAlerts = getAlerts;
const analytics_admin_services_1 = require("../services/analytics.admin.services");
const adminOnly = (req, res) => {
    if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ success: false, message: 'Access denied.' });
        return false;
    }
    return true;
};
const getAdminRevenueAnalytics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!adminOnly(req, res))
            return;
        const months = req.query.period ? parseInt(req.query.period) : 12;
        const data = yield (0, analytics_admin_services_1.getRevenueAnalytics)(months);
        res.status(200).json({ success: true, data });
    }
    catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});
exports.getAdminRevenueAnalytics = getAdminRevenueAnalytics;
const getAdminUserAnalytics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!adminOnly(req, res))
            return;
        const months = req.query.period ? parseInt(req.query.period) : 12;
        const data = yield (0, analytics_admin_services_1.getUserAnalytics)(months);
        res.status(200).json({ success: true, data });
    }
    catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});
exports.getAdminUserAnalytics = getAdminUserAnalytics;
const getAdminBookingAnalytics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!adminOnly(req, res))
            return;
        const months = req.query.period ? parseInt(req.query.period) : 6;
        const data = yield (0, analytics_admin_services_1.getBookingAnalytics)(months);
        res.status(200).json({ success: true, data });
    }
    catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});
exports.getAdminBookingAnalytics = getAdminBookingAnalytics;
const getAdminQualityAnalytics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!adminOnly(req, res))
            return;
        const months = req.query.period ? parseInt(req.query.period) : 6;
        const data = yield (0, analytics_admin_services_1.getQualityAnalytics)(months);
        res.status(200).json({ success: true, data });
    }
    catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});
exports.getAdminQualityAnalytics = getAdminQualityAnalytics;
const getAdminTopPerformers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!adminOnly(req, res))
            return;
        const data = yield (0, analytics_admin_services_1.getTopPerformers)();
        res.status(200).json({ success: true, data });
    }
    catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});
exports.getAdminTopPerformers = getAdminTopPerformers;
//# sourceMappingURL=analytics.controller.js.map