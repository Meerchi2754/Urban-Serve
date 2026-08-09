import { Router } from 'express';
import { PaymentController } from '../controller/payment.controller';
import { authenticate, authorize } from '../middleware/middleware';

const router = Router();

// Create Razorpay order (Consumer only)
router.post(
  '/create-order',
  authenticate,
  authorize('CONSUMER'),
  PaymentController.createOrder
);

// Verify payment (Consumer only)
router.post(
  '/verify',
  authenticate,
  authorize('CONSUMER'),
  PaymentController.verifyPayment
);

// Get payment details (Consumer only)
router.get(
  '/:bookingId',
  authenticate,
  authorize('CONSUMER', 'ADMIN'),
  PaymentController.getPaymentDetails
);

// Process refund (Admin only)
router.post(
  '/refund',
  authenticate,
  authorize('ADMIN'),
  PaymentController.processRefund
);

// Razorpay webhook (No auth - verified by signature)
router.post('/webhook', PaymentController.handleWebhook);

export default router;
