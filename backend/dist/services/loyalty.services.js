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
exports.LoyaltyService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
class LoyaltyService {
    /**
     * Get or create loyalty wallet for a consumer
     */
    static getOrCreateWallet(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let wallet = yield prisma_1.default.loyaltyWallet.findUnique({
                    where: { consumerId: userId },
                });
                if (!wallet) {
                    wallet = yield prisma_1.default.loyaltyWallet.create({
                        data: {
                            consumerId: userId,
                            pointsBalance: 0,
                        },
                    });
                }
                // Calculate equivalent discount value (1 point = ₹1)
                const discountValue = wallet.pointsBalance;
                return {
                    id: wallet.id,
                    pointsBalance: wallet.pointsBalance,
                    discountValue,
                    createdAt: wallet.createdAt,
                    updatedAt: wallet.updatedAt,
                };
            }
            catch (error) {
                throw new Error(`Failed to get wallet: ${error.message}`);
            }
        });
    }
    /**
     * Get transaction history with pagination
     */
    static getTransactionHistory(userId_1) {
        return __awaiter(this, arguments, void 0, function* (userId, page = 1, limit = 10) {
            try {
                const wallet = yield prisma_1.default.loyaltyWallet.findUnique({
                    where: { consumerId: userId },
                });
                if (!wallet) {
                    return {
                        transactions: [],
                        pagination: {
                            total: 0,
                            page,
                            limit,
                            totalPages: 0,
                        },
                    };
                }
                const skip = (page - 1) * limit;
                const transactions = yield prisma_1.default.loyaltyTransaction.findMany({
                    where: { walletId: wallet.id },
                    include: {
                        booking: {
                            select: {
                                id: true,
                                service: {
                                    select: {
                                        title: true,
                                    },
                                },
                                totalAmount: true,
                                createdAt: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                    skip,
                    take: limit,
                });
                const total = yield prisma_1.default.loyaltyTransaction.count({
                    where: { walletId: wallet.id },
                });
                // Format transactions
                const formattedTransactions = transactions.map((txn) => ({
                    id: txn.id,
                    points: txn.points,
                    type: txn.type,
                    description: this.getTransactionDescription(txn),
                    createdAt: txn.createdAt,
                    booking: txn.booking
                        ? {
                            id: txn.booking.id,
                            serviceTitle: txn.booking.service.title,
                            totalAmount: txn.booking.totalAmount,
                        }
                        : null,
                }));
                return {
                    transactions: formattedTransactions,
                    pagination: {
                        total,
                        page,
                        limit,
                        totalPages: Math.ceil(total / limit),
                    },
                };
            }
            catch (error) {
                throw new Error(`Failed to get transaction history: ${error.message}`);
            }
        });
    }
    /**
     * Award loyalty points for a booking
     */
    static awardPoints(userId, bookingId, points) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const wallet = yield this.getOrCreateWallet(userId);
                // Create transaction
                const transaction = yield prisma_1.default.loyaltyTransaction.create({
                    data: {
                        walletId: wallet.id,
                        bookingId,
                        points,
                        type: 'EARN',
                    },
                });
                // Update wallet balance
                yield prisma_1.default.loyaltyWallet.update({
                    where: { id: wallet.id },
                    data: {
                        pointsBalance: {
                            increment: points,
                        },
                    },
                });
                return transaction;
            }
            catch (error) {
                throw new Error(`Failed to award points: ${error.message}`);
            }
        });
    }
    /**
     * Redeem loyalty points for a booking
     */
    static redeemPoints(userId, bookingId, points) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const wallet = yield this.getOrCreateWallet(userId);
                if (wallet.pointsBalance < points) {
                    throw new Error('Insufficient loyalty points');
                }
                // Create transaction
                const transaction = yield prisma_1.default.loyaltyTransaction.create({
                    data: {
                        walletId: wallet.id,
                        bookingId,
                        points: -points, // Negative for redemption
                        type: 'REDEEM',
                    },
                });
                // Update wallet balance
                yield prisma_1.default.loyaltyWallet.update({
                    where: { id: wallet.id },
                    data: {
                        pointsBalance: {
                            decrement: points,
                        },
                    },
                });
                return transaction;
            }
            catch (error) {
                throw new Error(`Failed to redeem points: ${error.message}`);
            }
        });
    }
    /**
     * Get transaction description based on type and booking
     */
    static getTransactionDescription(transaction) {
        if (transaction.type === 'EARN') {
            if (transaction.booking) {
                return `Earned from booking: ${transaction.booking.service.title}`;
            }
            return 'Points earned';
        }
        else {
            if (transaction.booking) {
                return `Redeemed for booking: ${transaction.booking.service.title}`;
            }
            return 'Points redeemed';
        }
    }
}
exports.LoyaltyService = LoyaltyService;
//# sourceMappingURL=loyalty.services.js.map