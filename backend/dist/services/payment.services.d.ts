export declare class PaymentService {
    /**
     * Create Razorpay order for a booking
     */
    static createOrder(bookingId: number, userId: number): Promise<{
        orderId: string;
        amount: string | number;
        currency: string;
        bookingId: number;
        keyId: string | undefined;
        totalAmount: number;
        loyaltyDiscountAmount: number;
        finalPayableAmount: number;
    }>;
    /**
     * Verify Razorpay payment signature
     */
    static verifyPayment(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string, userId: number): Promise<{
        success: boolean;
        bookingId: number;
        paymentId: string;
        message: string;
    }>;
    /**
     * Process refund for a booking
     */
    static processRefund(bookingId: number, refundAmount: number, reason: string, adminId: number): Promise<{
        success: boolean;
        refundId: string;
        amount: number;
        loyaltyPointsRestored: number;
        message: string;
    }>;
    /**
     * Get payment details for a booking
     */
    static getPaymentDetails(bookingId: number, userId: number): Promise<{
        bookingId: number;
        totalAmount: number;
        loyaltyDiscountAmount: number;
        finalPayableAmount: number;
        amount: number;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        paymentId: string | null;
        razorpayOrderId: string | null;
        loyaltyPointsUsed: number;
        createdAt: Date;
    }>;
}
//# sourceMappingURL=payment.services.d.ts.map