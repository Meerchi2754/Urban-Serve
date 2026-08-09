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
exports.PaymentController = void 0;
const payment_services_1 = require("../services/payment.services");
const zod_1 = require("zod");
// Validation schemas
const createOrderSchema = zod_1.z.object({
    bookingId: zod_1.z.number().int().positive(),
});
const verifyPaymentSchema = zod_1.z.object({
    razorpay_order_id: zod_1.z.string(),
    razorpay_payment_id: zod_1.z.string(),
    razorpay_signature: zod_1.z.string(),
});
const refundSchema = zod_1.z.object({
    bookingId: zod_1.z.number().int().positive(),
    refundAmount: zod_1.z.number().positive(),
    reason: zod_1.z.string().min(10),
});
class PaymentController {
    /**
     * Create Razorpay order
     * POST /api/v1/payments/create-order
     */
    static createOrder(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Check if Razorpay credentials are configured
                if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET ||
                    process.env.RAZORPAY_KEY_ID === 'your_razorpay_key_id' ||
                    process.env.RAZORPAY_KEY_SECRET === 'your_razorpay_key_secret') {
                    return res.status(500).json({
                        success: false,
                        message: 'Razorpay credentials not configured. Please update RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env file.',
                    });
                }
                console.log('Create order request:', {
                    body: req.body,
                    user: req.user,
                });
                const { bookingId } = createOrderSchema.parse(req.body);
                const userId = req.user.userId;
                console.log('Creating order for:', { bookingId, userId });
                const orderData = yield payment_services_1.PaymentService.createOrder(bookingId, userId);
                res.status(200).json({
                    success: true,
                    message: 'Razorpay order created successfully',
                    data: orderData,
                });
            }
            catch (error) {
                console.error('Create order error:', error);
                res.status(400).json({
                    success: false,
                    message: error.message || 'Failed to create order',
                });
            }
        });
    }
    /**
     * Verify Razorpay payment
     * POST /api/v1/payments/verify
     */
    static verifyPayment(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = verifyPaymentSchema.parse(req.body);
                const userId = req.user.userId;
                const result = yield payment_services_1.PaymentService.verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature, userId);
                res.status(200).json({
                    success: true,
                    message: 'Payment verified successfully',
                    data: result,
                });
            }
            catch (error) {
                console.error('Verify payment error:', error);
                res.status(400).json({
                    success: false,
                    message: error.message || 'Payment verification failed',
                });
            }
        });
    }
    /**
     * Process refund (Admin only)
     * POST /api/v1/payments/refund
     */
    static processRefund(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { bookingId, refundAmount, reason } = refundSchema.parse(req.body);
                const adminId = req.user.userId;
                const result = yield payment_services_1.PaymentService.processRefund(bookingId, refundAmount, reason, adminId);
                res.status(200).json({
                    success: true,
                    message: 'Refund processed successfully',
                    data: result,
                });
            }
            catch (error) {
                console.error('Refund error:', error);
                res.status(400).json({
                    success: false,
                    message: error.message || 'Failed to process refund',
                });
            }
        });
    }
    /**
     * Get payment details
     * GET /api/v1/payments/:bookingId
     */
    static getPaymentDetails(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const bookingIdParam = req.params.bookingId;
                if (!bookingIdParam) {
                    return res.status(400).json({
                        success: false,
                        message: 'Booking ID is required',
                    });
                }
                // Handle array case for params
                const bookingIdStr = Array.isArray(bookingIdParam)
                    ? bookingIdParam[0]
                    : bookingIdParam;
                if (!bookingIdStr) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid booking ID',
                    });
                }
                const bookingId = parseInt(bookingIdStr);
                const userId = req.user.userId;
                if (isNaN(bookingId)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid booking ID format',
                    });
                }
                const paymentDetails = yield payment_services_1.PaymentService.getPaymentDetails(bookingId, userId);
                res.status(200).json({
                    success: true,
                    data: paymentDetails,
                });
            }
            catch (error) {
                console.error('Get payment details error:', error);
                res.status(400).json({
                    success: false,
                    message: error.message || 'Failed to fetch payment details',
                });
            }
        });
    }
    /**
     * Razorpay webhook handler
     * POST /api/v1/payments/webhook
     */
    static handleWebhook(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const webhookSignatureHeader = req.headers['x-razorpay-signature'];
                const webhookSignature = Array.isArray(webhookSignatureHeader)
                    ? webhookSignatureHeader[0]
                    : webhookSignatureHeader;
                if (!webhookSignature) {
                    return res.status(400).json({
                        success: false,
                        message: 'Missing webhook signature',
                    });
                }
                const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
                // Verify webhook signature
                const crypto = require('crypto');
                const expectedSignature = crypto
                    .createHmac('sha256', webhookSecret)
                    .update(JSON.stringify(req.body))
                    .digest('hex');
                if (webhookSignature !== expectedSignature) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid webhook signature',
                    });
                }
                // Process webhook event
                const event = req.body.event;
                const payload = req.body.payload;
                console.log('Razorpay webhook event:', event);
                // Handle different webhook events
                switch (event) {
                    case 'payment.captured':
                        console.log('Payment captured:', payload.payment.entity.id);
                        break;
                    case 'payment.failed':
                        console.log('Payment failed:', payload.payment.entity.id);
                        break;
                    case 'refund.processed':
                        console.log('Refund processed:', payload.refund.entity.id);
                        break;
                    default:
                        console.log('Unhandled webhook event:', event);
                }
                res.status(200).json({ success: true });
            }
            catch (error) {
                console.error('Webhook error:', error);
                res.status(500).json({
                    success: false,
                    message: 'Webhook processing failed',
                });
            }
        });
    }
}
exports.PaymentController = PaymentController;
//# sourceMappingURL=payment.controller.js.map