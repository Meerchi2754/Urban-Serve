"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payment_controller_1 = require("../controller/payment.controller");
const middleware_1 = require("../middleware/middleware");
const router = (0, express_1.Router)();
// Create Razorpay order (Consumer only)
router.post('/create-order', middleware_1.authenticate, (0, middleware_1.authorize)('CONSUMER'), payment_controller_1.PaymentController.createOrder);
// Verify payment (Consumer only)
router.post('/verify', middleware_1.authenticate, (0, middleware_1.authorize)('CONSUMER'), payment_controller_1.PaymentController.verifyPayment);
// Get payment details (Consumer only)
router.get('/:bookingId', middleware_1.authenticate, (0, middleware_1.authorize)('CONSUMER', 'ADMIN'), payment_controller_1.PaymentController.getPaymentDetails);
// Process refund (Admin only)
router.post('/refund', middleware_1.authenticate, (0, middleware_1.authorize)('ADMIN'), payment_controller_1.PaymentController.processRefund);
// Razorpay webhook (No auth - verified by signature)
router.post('/webhook', payment_controller_1.PaymentController.handleWebhook);
exports.default = router;
//# sourceMappingURL=payment.routes.js.map