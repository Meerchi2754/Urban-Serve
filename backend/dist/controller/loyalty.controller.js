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
exports.LoyaltyController = void 0;
const loyalty_services_1 = require("../services/loyalty.services");
class LoyaltyController {
    /**
     * Get loyalty wallet balance
     * GET /api/v1/consumer/loyalty-wallet
     */
    static getWallet(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                const wallet = yield loyalty_services_1.LoyaltyService.getOrCreateWallet(userId);
                res.status(200).json({
                    success: true,
                    data: wallet,
                });
            }
            catch (error) {
                console.error('Get wallet error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to fetch loyalty wallet',
                });
            }
        });
    }
    /**
     * Get loyalty transaction history
     * GET /api/v1/consumer/loyalty-transactions
     */
    static getTransactions(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                const page = parseInt(req.query.page) || 1;
                const limit = parseInt(req.query.limit) || 10;
                const data = yield loyalty_services_1.LoyaltyService.getTransactionHistory(userId, page, limit);
                res.status(200).json({
                    success: true,
                    data,
                });
            }
            catch (error) {
                console.error('Get transactions error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to fetch transactions',
                });
            }
        });
    }
}
exports.LoyaltyController = LoyaltyController;
//# sourceMappingURL=loyalty.controller.js.map