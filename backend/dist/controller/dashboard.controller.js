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
exports.getAdminDashboard = exports.getSubAdminDashboard = exports.getProviderDashboard = exports.getConsumerDashboard = void 0;
const dashboard_services_1 = require("../services/dashboard.services");
/**
 * Get Consumer Dashboard Data
 * GET /api/v1/dashboard/consumer
 * @access Private (CONSUMER only)
 */
const getConsumerDashboard = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'CONSUMER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Consumer role required.',
            });
            return;
        }
        const dashboardData = yield (0, dashboard_services_1.getConsumerDashboardData)(req.user.userId);
        res.status(200).json({
            success: true,
            data: dashboardData,
        });
    }
    catch (error) {
        console.error('Consumer dashboard error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch consumer dashboard data',
        });
    }
});
exports.getConsumerDashboard = getConsumerDashboard;
/**
 * Get Provider Dashboard Data
 * GET /api/v1/dashboard/provider
 * @access Private (PROVIDER only)
 */
const getProviderDashboard = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        const dashboardData = yield (0, dashboard_services_1.getProviderDashboardData)(req.user.userId);
        res.status(200).json({
            success: true,
            data: dashboardData,
        });
    }
    catch (error) {
        console.error('Provider dashboard error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch provider dashboard data',
        });
    }
});
exports.getProviderDashboard = getProviderDashboard;
/**
 * Get Sub-Admin Dashboard Data
 * GET /api/v1/dashboard/subadmin
 * @access Private (SUB_ADMIN only)
 */
const getSubAdminDashboard = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'SUB_ADMIN') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Sub-Admin role required.',
            });
            return;
        }
        const dashboardData = yield (0, dashboard_services_1.getSubAdminDashboardData)();
        res.status(200).json({
            success: true,
            data: dashboardData,
        });
    }
    catch (error) {
        console.error('Sub-Admin dashboard error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch sub-admin dashboard data',
        });
    }
});
exports.getSubAdminDashboard = getSubAdminDashboard;
/**
 * Get Admin Dashboard Data
 * GET /api/v1/dashboard/admin
 * @access Private (ADMIN only)
 */
const getAdminDashboard = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const dashboardData = yield (0, dashboard_services_1.getAdminDashboardData)();
        res.status(200).json({
            success: true,
            data: dashboardData,
        });
    }
    catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch admin dashboard data',
        });
    }
});
exports.getAdminDashboard = getAdminDashboard;
//# sourceMappingURL=dashboard.controller.js.map