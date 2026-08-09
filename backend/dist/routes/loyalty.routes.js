"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const loyalty_controller_1 = require("../controller/loyalty.controller");
const middleware_1 = require("../middleware/middleware");
const loyaltyRouter = (0, express_1.Router)();
// Get loyalty wallet
loyaltyRouter.get('/wallet', middleware_1.protect, loyalty_controller_1.LoyaltyController.getWallet);
// Get transaction history
loyaltyRouter.get('/transactions', middleware_1.protect, loyalty_controller_1.LoyaltyController.getTransactions);
exports.default = loyaltyRouter;
//# sourceMappingURL=loyalty.routes.js.map