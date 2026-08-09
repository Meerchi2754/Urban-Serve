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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateBank = exports.getWithdrawals = exports.withdraw = exports.getMonthly = exports.getBreakdown = exports.getSummary = void 0;
const earnings_services_1 = require("../services/earnings.services");
const prisma_1 = __importDefault(require("../config/prisma"));
const zod_1 = require("zod");
// Validation schemas
const withdrawalSchema = zod_1.z.object({
    amount: zod_1.z.number().positive().min(500, 'Minimum withdrawal amount is ₹500'),
});
const bankAccountSchema = zod_1.z.object({
    bankAccountNumber: zod_1.z.string().min(9).max(18),
    bankIfscCode: zod_1.z.string().length(11),
    bankAccountHolderName: zod_1.z.string().min(3),
    bankName: zod_1.z.string().min(3),
});
/**
 * Get earnings summary
 * GET /api/v1/earnings/summary
 * @access Private (PROVIDER only)
 */
const getSummary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const summary = yield (0, earnings_services_1.getEarningsSummary)(provider.id);
        res.status(200).json({
            success: true,
            data: summary,
        });
    }
    catch (error) {
        console.error('Get earnings summary error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch earnings summary',
        });
    }
});
exports.getSummary = getSummary;
/**
 * Get earnings breakdown
 * GET /api/v1/earnings/breakdown
 * @access Private (PROVIDER only)
 */
const getBreakdown = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const page = req.query.page ? parseInt(req.query.page) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit) : 10;
        const breakdown = yield (0, earnings_services_1.getEarningsBreakdown)(provider.id, page, limit);
        res.status(200).json({
            success: true,
            data: breakdown,
        });
    }
    catch (error) {
        console.error('Get earnings breakdown error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch earnings breakdown',
        });
    }
});
exports.getBreakdown = getBreakdown;
/**
 * Get monthly earnings chart data
 * GET /api/v1/earnings/monthly
 * @access Private (PROVIDER only)
 */
const getMonthly = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const monthlyData = yield (0, earnings_services_1.getMonthlyEarnings)(provider.id);
        res.status(200).json({
            success: true,
            data: monthlyData,
        });
    }
    catch (error) {
        console.error('Get monthly earnings error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch monthly earnings',
        });
    }
});
exports.getMonthly = getMonthly;
/**
 * Request withdrawal
 * POST /api/v1/earnings/withdraw
 * @access Private (PROVIDER only)
 */
const withdraw = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        // Validate request body
        const validatedData = withdrawalSchema.parse(req.body);
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const withdrawal = yield (0, earnings_services_1.requestWithdrawal)(provider.id, validatedData.amount);
        res.status(201).json({
            success: true,
            message: 'Withdrawal request submitted successfully',
            data: withdrawal,
        });
    }
    catch (error) {
        console.error('Withdrawal request error:', error);
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            });
            return;
        }
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to process withdrawal request',
        });
    }
});
exports.withdraw = withdraw;
/**
 * Get withdrawal history
 * GET /api/v1/earnings/withdrawals
 * @access Private (PROVIDER only)
 */
const getWithdrawals = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const page = req.query.page ? parseInt(req.query.page) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit) : 10;
        const history = yield (0, earnings_services_1.getWithdrawalHistory)(provider.id, page, limit);
        res.status(200).json({
            success: true,
            data: history,
        });
    }
    catch (error) {
        console.error('Get withdrawal history error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch withdrawal history',
        });
    }
});
exports.getWithdrawals = getWithdrawals;
/**
 * Update bank account
 * PATCH /api/v1/earnings/bank-account
 * @access Private (PROVIDER only)
 */
const updateBank = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        // Validate request body
        const validatedData = bankAccountSchema.parse(req.body);
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        yield (0, earnings_services_1.updateBankAccount)(provider.id, validatedData);
        res.status(200).json({
            success: true,
            message: 'Bank account updated successfully',
        });
    }
    catch (error) {
        console.error('Update bank account error:', error);
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            });
            return;
        }
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update bank account',
        });
    }
});
exports.updateBank = updateBank;
//# sourceMappingURL=earnings.controller.js.map