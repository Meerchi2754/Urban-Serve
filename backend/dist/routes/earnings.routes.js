"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const earnings_controller_1 = require("../controller/earnings.controller");
const router = (0, express_1.Router)();
/**
 * Earnings Routes
 * All routes require authentication and PROVIDER role
 */
router.get('/summary', middleware_1.protect, earnings_controller_1.getSummary);
router.get('/breakdown', middleware_1.protect, earnings_controller_1.getBreakdown);
router.get('/monthly', middleware_1.protect, earnings_controller_1.getMonthly);
router.post('/withdraw', middleware_1.protect, earnings_controller_1.withdraw);
router.get('/withdrawals', middleware_1.protect, earnings_controller_1.getWithdrawals);
router.patch('/bank-account', middleware_1.protect, earnings_controller_1.updateBank);
exports.default = router;
//# sourceMappingURL=earnings.routes.js.map