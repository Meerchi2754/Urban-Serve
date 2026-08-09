import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
export declare class PaymentController {
    /**
     * Create Razorpay order
     * POST /api/v1/payments/create-order
     */
    static createOrder(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Verify Razorpay payment
     * POST /api/v1/payments/verify
     */
    static verifyPayment(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Process refund (Admin only)
     * POST /api/v1/payments/refund
     */
    static processRefund(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Get payment details
     * GET /api/v1/payments/:bookingId
     */
    static getPaymentDetails(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Razorpay webhook handler
     * POST /api/v1/payments/webhook
     */
    static handleWebhook(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=payment.controller.d.ts.map