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
exports.updateProviderProfile = exports.getProviderProfile = exports.updateProviderBankAccount = exports.getProviderBankAccount = exports.requestWithdrawal = exports.getProviderWithdrawals = exports.getProviderTransactions = exports.getProviderEarningsSummary = exports.getProviderDetailId = exports.createService = exports.initalsizeProviderDetail = exports.updateProvider = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const updateProvider = (userId, userData) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, phonenumber, experience, skill } = userData;
    const { id } = userId;
    const user = yield prisma_1.default.user.update({
        where: { id },
        data: Object.assign(Object.assign({}, (name && { name })), (phonenumber && { phoneNumber: phonenumber })),
    });
    //Provider Table Entry
    const providerUpdate = yield prisma_1.default.provider.update({
        where: {
            userId: id,
        },
        data: Object.assign(Object.assign({}, (experience && { expertise: experience })), (skill && { skillLevel: skill })),
    });
    return [user, providerUpdate];
});
exports.updateProvider = updateProvider;
// Provider Detail Entry
const initalsizeProviderDetail = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const initalresponse = yield prisma_1.default.provider.create({
        data: {
            userId: userId,
        },
    });
    return initalresponse;
});
exports.initalsizeProviderDetail = initalsizeProviderDetail;
const createService = (userId, serviceData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        //GETTING PROVIDER ID USING USERID.
        const service = yield prisma_1.default.service.create({
            data: Object.assign({ providerId: Number(userId) }, serviceData),
        });
        return service;
    }
    catch (error) {
        throw new Error(`${error.message}`);
    }
});
exports.createService = createService;
const getProviderDetailId = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const response = yield prisma_1.default.provider.findUnique({
            where: {
                userId: userId,
            },
        });
        return response;
    }
    catch (error) {
        console.log(error.message);
        throw new Error(`${error.message}`);
    }
});
exports.getProviderDetailId = getProviderDetailId;
/**
 * Get provider earnings summary
 */
const getProviderEarningsSummary = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId },
            select: { id: true },
        });
        if (!provider) {
            throw new Error('Provider not found');
        }
        // Get all completed bookings for this provider
        const completedBookings = yield prisma_1.default.booking.findMany({
            where: {
                providerId: provider.id,
                status: 'COMPLETED',
            },
            select: {
                totalAmount: true,
                createdAt: true,
            },
        });
        // Calculate total earnings
        const totalEarnings = completedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
        // Calculate this month's earnings
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthEarnings = completedBookings
            .filter((booking) => new Date(booking.createdAt) >= startOfMonth)
            .reduce((sum, booking) => sum + booking.totalAmount, 0);
        // Calculate last month's earnings
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        const lastMonthEarnings = completedBookings
            .filter((booking) => new Date(booking.createdAt) >= startOfLastMonth &&
            new Date(booking.createdAt) <= endOfLastMonth)
            .reduce((sum, booking) => sum + booking.totalAmount, 0);
        // Get pending withdrawals
        const pendingWithdrawals = yield prisma_1.default.withdrawalRequest.aggregate({
            where: {
                providerId: provider.id,
                status: 'PENDING',
            },
            _sum: {
                amount: true,
            },
        });
        // Get total withdrawn amount
        const totalWithdrawn = yield prisma_1.default.withdrawalRequest.aggregate({
            where: {
                providerId: provider.id,
                status: 'COMPLETED',
            },
            _sum: {
                amount: true,
            },
        });
        const availableBalance = totalEarnings - (totalWithdrawn._sum.amount || 0) - (pendingWithdrawals._sum.amount || 0);
        return {
            totalEarnings,
            availableBalance,
            pendingWithdrawals: pendingWithdrawals._sum.amount || 0,
            thisMonthEarnings,
            lastMonthEarnings,
        };
    }
    catch (error) {
        throw new Error(`Failed to get earnings summary: ${error.message}`);
    }
});
exports.getProviderEarningsSummary = getProviderEarningsSummary;
/**
 * Get provider transaction history
 */
const getProviderTransactions = (userId_1, ...args_1) => __awaiter(void 0, [userId_1, ...args_1], void 0, function* (userId, page = 1, limit = 10, type) {
    try {
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId },
            select: { id: true },
        });
        if (!provider) {
            throw new Error('Provider not found');
        }
        const skip = (page - 1) * limit;
        // Get completed bookings as earnings transactions
        const bookings = yield prisma_1.default.booking.findMany({
            where: {
                providerId: provider.id,
                status: 'COMPLETED',
            },
            include: {
                service: {
                    select: {
                        title: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            skip,
            take: limit,
        });
        // Transform bookings to transaction format
        const transactions = bookings.map((booking) => ({
            id: booking.id,
            type: 'EARNING',
            amount: booking.totalAmount,
            status: 'COMPLETED',
            description: `Payment received for ${booking.service.title}`,
            createdAt: booking.createdAt,
            booking: {
                id: booking.id,
                service: {
                    title: booking.service.title,
                },
            },
        }));
        const total = yield prisma_1.default.booking.count({
            where: {
                providerId: provider.id,
                status: 'COMPLETED',
            },
        });
        return {
            transactions,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    catch (error) {
        throw new Error(`Failed to get transactions: ${error.message}`);
    }
});
exports.getProviderTransactions = getProviderTransactions;
/**
 * Get provider withdrawal requests
 */
const getProviderWithdrawals = (userId_1, ...args_1) => __awaiter(void 0, [userId_1, ...args_1], void 0, function* (userId, page = 1, limit = 10, status) {
    try {
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId },
            select: { id: true },
        });
        if (!provider) {
            throw new Error('Provider not found');
        }
        const skip = (page - 1) * limit;
        const where = {
            providerId: provider.id,
        };
        if (status) {
            where.status = status.toUpperCase();
        }
        const withdrawals = yield prisma_1.default.withdrawalRequest.findMany({
            where,
            orderBy: {
                requestedAt: 'desc',
            },
            skip,
            take: limit,
        });
        const total = yield prisma_1.default.withdrawalRequest.count({ where });
        return {
            withdrawals,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    catch (error) {
        throw new Error(`Failed to get withdrawals: ${error.message}`);
    }
});
exports.getProviderWithdrawals = getProviderWithdrawals;
/**
 * Request withdrawal
 */
const requestWithdrawal = (userId, amount) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId },
            select: { id: true },
        });
        if (!provider) {
            throw new Error('Provider not found');
        }
        // Validate minimum amount
        if (amount < 500) {
            throw new Error('Minimum withdrawal amount is ₹500');
        }
        // Get earnings summary to check available balance
        const summary = yield (0, exports.getProviderEarningsSummary)(userId);
        if (amount > summary.availableBalance) {
            throw new Error('Insufficient balance');
        }
        // Create withdrawal request
        const withdrawal = yield prisma_1.default.withdrawalRequest.create({
            data: {
                providerId: provider.id,
                amount,
                status: 'PENDING',
                requestedAt: new Date(),
            },
        });
        return withdrawal;
    }
    catch (error) {
        throw new Error(`Failed to request withdrawal: ${error.message}`);
    }
});
exports.requestWithdrawal = requestWithdrawal;
/**
 * Get provider bank account
 */
const getProviderBankAccount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId },
            select: {
                id: true,
                bankAccountHolderName: true,
                bankAccountNumber: true,
                bankIfscCode: true,
                bankName: true,
            },
        });
        if (!provider) {
            throw new Error('Provider not found');
        }
        return {
            accountHolderName: provider.bankAccountHolderName,
            accountNumber: provider.bankAccountNumber,
            ifscCode: provider.bankIfscCode,
            bankName: provider.bankName,
        };
    }
    catch (error) {
        throw new Error(`Failed to get bank account: ${error.message}`);
    }
});
exports.getProviderBankAccount = getProviderBankAccount;
/**
 * Update provider bank account
 */
const updateProviderBankAccount = (userId, bankDetails) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const provider = yield prisma_1.default.provider.update({
            where: { userId },
            data: {
                bankAccountHolderName: bankDetails.accountHolderName,
                bankAccountNumber: bankDetails.accountNumber,
                bankIfscCode: bankDetails.ifscCode,
                bankName: bankDetails.bankName,
            },
        });
        return {
            accountHolderName: provider.bankAccountHolderName,
            accountNumber: provider.bankAccountNumber,
            ifscCode: provider.bankIfscCode,
            bankName: provider.bankName,
        };
    }
    catch (error) {
        throw new Error(`Failed to update bank account: ${error.message}`);
    }
});
exports.updateProviderBankAccount = updateProviderBankAccount;
/**
 * Get provider profile
 */
const getProviderProfile = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield prisma_1.default.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                phoneNumber: true,
                city: true,
            },
        });
        if (!user) {
            throw new Error('User not found');
        }
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId },
            select: {
                id: true,
                bio: true,
                profilePhoto: true,
                skillLevel: true,
                totalServices: true,
                commissionRate: true,
                confidenceScore: true,
                expertise: true,
                serviceAreas: true,
                bankAccountNumber: true,
                bankIfscCode: true,
                bankAccountHolderName: true,
                bankName: true,
            },
        });
        if (!provider) {
            throw new Error('Provider not found');
        }
        return Object.assign(Object.assign({}, user), provider);
    }
    catch (error) {
        throw new Error(`Failed to get provider profile: ${error.message}`);
    }
});
exports.getProviderProfile = getProviderProfile;
/**
 * Update provider profile
 */
const updateProviderProfile = (userId, profileData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, phoneNumber, city, bio, expertise, serviceAreas, profilePhoto } = profileData;
        // Update user table
        const userUpdateData = {};
        if (name !== undefined)
            userUpdateData.name = name;
        if (phoneNumber !== undefined)
            userUpdateData.phoneNumber = phoneNumber;
        if (city !== undefined)
            userUpdateData.city = city;
        if (Object.keys(userUpdateData).length > 0) {
            yield prisma_1.default.user.update({
                where: { id: userId },
                data: userUpdateData,
            });
        }
        // Update provider table
        const providerUpdateData = {};
        if (bio !== undefined)
            providerUpdateData.bio = bio;
        if (expertise !== undefined)
            providerUpdateData.expertise = expertise;
        if (serviceAreas !== undefined)
            providerUpdateData.serviceAreas = serviceAreas;
        if (profilePhoto !== undefined)
            providerUpdateData.profilePhoto = profilePhoto;
        if (Object.keys(providerUpdateData).length > 0) {
            yield prisma_1.default.provider.update({
                where: { userId },
                data: providerUpdateData,
            });
        }
        // Return updated profile
        return yield (0, exports.getProviderProfile)(userId);
    }
    catch (error) {
        throw new Error(`Failed to update provider profile: ${error.message}`);
    }
});
exports.updateProviderProfile = updateProviderProfile;
//# sourceMappingURL=provider.services.js.map