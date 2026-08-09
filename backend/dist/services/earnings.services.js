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
exports.updateBankAccount = exports.getWithdrawalHistory = exports.requestWithdrawal = exports.getMonthlyEarnings = exports.getEarningsBreakdown = exports.getEarningsSummary = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
/**
 * Get provider earnings summary
 */
const getEarningsSummary = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    // Get all completed bookings
    const completedBookings = yield prisma_1.default.booking.findMany({
        where: {
            providerId,
            status: 'COMPLETED',
            paymentStatus: 'PAID',
        },
        select: {
            totalAmount: true,
            createdAt: true,
        },
    });
    // Get provider commission rate
    const provider = yield prisma_1.default.provider.findUnique({
        where: { id: providerId },
        select: { commissionRate: true },
    });
    const commissionRate = (provider === null || provider === void 0 ? void 0 : provider.commissionRate) || 15;
    // Calculate total earnings
    const totalRevenue = completedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
    const platformFee = (totalRevenue * commissionRate) / 100;
    const totalEarnings = totalRevenue - platformFee;
    // Calculate current month earnings
    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const monthlyBookings = completedBookings.filter((booking) => new Date(booking.createdAt) >= startOfMonth);
    const monthlyRevenue = monthlyBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
    const monthlyPlatformFee = (monthlyRevenue * commissionRate) / 100;
    const monthlyEarnings = monthlyRevenue - monthlyPlatformFee;
    // Get pending withdrawals
    const pendingWithdrawals = yield prisma_1.default.withdrawalRequest.findMany({
        where: {
            providerId,
            status: {
                in: ['PENDING', 'APPROVED', 'PROCESSING'],
            },
        },
    });
    const pendingAmount = pendingWithdrawals.reduce((sum, req) => sum + req.amount, 0);
    // Calculate available balance
    const completedWithdrawals = yield prisma_1.default.withdrawalRequest.findMany({
        where: {
            providerId,
            status: 'COMPLETED',
        },
    });
    const withdrawnAmount = completedWithdrawals.reduce((sum, req) => sum + req.amount, 0);
    const availableBalance = totalEarnings - withdrawnAmount - pendingAmount;
    return {
        totalEarnings: Math.round(totalEarnings * 100) / 100,
        monthlyEarnings: Math.round(monthlyEarnings * 100) / 100,
        availableBalance: Math.round(availableBalance * 100) / 100,
        pendingWithdrawals: Math.round(pendingAmount * 100) / 100,
        totalWithdrawn: Math.round(withdrawnAmount * 100) / 100,
        commissionRate,
        totalBookings: completedBookings.length,
    };
});
exports.getEarningsSummary = getEarningsSummary;
/**
 * Get earnings breakdown by booking
 */
const getEarningsBreakdown = (providerId_1, ...args_1) => __awaiter(void 0, [providerId_1, ...args_1], void 0, function* (providerId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    // Get provider commission rate
    const provider = yield prisma_1.default.provider.findUnique({
        where: { id: providerId },
        select: { commissionRate: true },
    });
    const commissionRate = (provider === null || provider === void 0 ? void 0 : provider.commissionRate) || 15;
    // Get completed bookings with details
    const [bookings, total] = yield Promise.all([
        prisma_1.default.booking.findMany({
            where: {
                providerId,
                status: 'COMPLETED',
                paymentStatus: 'PAID',
            },
            skip,
            take: limit,
            orderBy: {
                createdAt: 'desc',
            },
            include: {
                service: {
                    select: {
                        title: true,
                        category: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
                consumer: {
                    select: {
                        name: true,
                    },
                },
            },
        }),
        prisma_1.default.booking.count({
            where: {
                providerId,
                status: 'COMPLETED',
                paymentStatus: 'PAID',
            },
        }),
    ]);
    // Calculate earnings for each booking
    const breakdown = bookings.map((booking) => {
        const platformFee = (booking.totalAmount * commissionRate) / 100;
        const earnings = booking.totalAmount - platformFee;
        return {
            bookingId: booking.id,
            serviceTitle: booking.service.title,
            category: booking.service.category.name,
            consumerName: booking.consumer.name,
            date: booking.createdAt,
            totalAmount: booking.totalAmount,
            platformFee: Math.round(platformFee * 100) / 100,
            earnings: Math.round(earnings * 100) / 100,
        };
    });
    return {
        breakdown,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getEarningsBreakdown = getEarningsBreakdown;
/**
 * Get monthly earnings for chart (last 6 months)
 */
const getMonthlyEarnings = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const currentDate = new Date();
    const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 5, 1);
    // Get provider commission rate
    const provider = yield prisma_1.default.provider.findUnique({
        where: { id: providerId },
        select: { commissionRate: true },
    });
    const commissionRate = (provider === null || provider === void 0 ? void 0 : provider.commissionRate) || 15;
    // Get all completed bookings from last 6 months
    const bookings = yield prisma_1.default.booking.findMany({
        where: {
            providerId,
            status: 'COMPLETED',
            paymentStatus: 'PAID',
            createdAt: {
                gte: sixMonthsAgo,
            },
        },
        select: {
            totalAmount: true,
            createdAt: true,
        },
    });
    // Group by month
    const monthlyData = {};
    for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        monthlyData[monthKey] = 0;
    }
    bookings.forEach((booking) => {
        const date = new Date(booking.createdAt);
        const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        if (monthlyData[monthKey] !== undefined) {
            const earnings = booking.totalAmount - (booking.totalAmount * commissionRate) / 100;
            monthlyData[monthKey] += earnings;
        }
    });
    // Convert to array format
    const chartData = Object.entries(monthlyData).map(([month, earnings]) => ({
        month,
        earnings: Math.round(earnings * 100) / 100,
    }));
    return chartData;
});
exports.getMonthlyEarnings = getMonthlyEarnings;
/**
 * Request withdrawal
 */
const requestWithdrawal = (providerId, amount) => __awaiter(void 0, void 0, void 0, function* () {
    // Validate amount
    if (amount < 500) {
        throw new Error('Minimum withdrawal amount is ₹500');
    }
    // Check if provider has bank account setup
    const provider = yield prisma_1.default.provider.findUnique({
        where: { id: providerId },
        select: {
            bankAccountNumber: true,
            bankIfscCode: true,
            bankAccountHolderName: true,
        },
    });
    if (!(provider === null || provider === void 0 ? void 0 : provider.bankAccountNumber) || !(provider === null || provider === void 0 ? void 0 : provider.bankIfscCode) || !(provider === null || provider === void 0 ? void 0 : provider.bankAccountHolderName)) {
        throw new Error('Please setup your bank account before requesting withdrawal');
    }
    // Check available balance
    const summary = yield (0, exports.getEarningsSummary)(providerId);
    if (amount > summary.availableBalance) {
        throw new Error('Insufficient balance for withdrawal');
    }
    // Create withdrawal request
    const withdrawal = yield prisma_1.default.withdrawalRequest.create({
        data: {
            providerId,
            amount,
            status: 'PENDING',
        },
    });
    return withdrawal;
});
exports.requestWithdrawal = requestWithdrawal;
/**
 * Get withdrawal history
 */
const getWithdrawalHistory = (providerId_1, ...args_1) => __awaiter(void 0, [providerId_1, ...args_1], void 0, function* (providerId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [withdrawals, total] = yield Promise.all([
        prisma_1.default.withdrawalRequest.findMany({
            where: { providerId },
            skip,
            take: limit,
            orderBy: {
                requestedAt: 'desc',
            },
        }),
        prisma_1.default.withdrawalRequest.count({
            where: { providerId },
        }),
    ]);
    return {
        withdrawals,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
});
exports.getWithdrawalHistory = getWithdrawalHistory;
/**
 * Update bank account details
 */
const updateBankAccount = (providerId, bankDetails) => __awaiter(void 0, void 0, void 0, function* () {
    const provider = yield prisma_1.default.provider.update({
        where: { id: providerId },
        data: {
            bankAccountNumber: bankDetails.bankAccountNumber,
            bankIfscCode: bankDetails.bankIfscCode,
            bankAccountHolderName: bankDetails.bankAccountHolderName,
            bankName: bankDetails.bankName,
        },
    });
    return provider;
});
exports.updateBankAccount = updateBankAccount;
//# sourceMappingURL=earnings.services.js.map