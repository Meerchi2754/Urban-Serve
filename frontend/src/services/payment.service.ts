import api from '../config/api';

export interface CreateOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  bookingId: number;
  keyId: string;
}

export interface VerifyPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface PaymentDetails {
  bookingId: number;
  amount: number;
  paymentStatus: string;
  paymentId: string | null;
  razorpayOrderId: string | null;
  loyaltyPointsUsed: number;
  createdAt: string;
}

export const paymentService = {
  /**
   * Create Razorpay order
   */
  createOrder: async (bookingId: number): Promise<CreateOrderResponse> => {
    const response = await api.post('/payments/create-order', { bookingId });
    return response.data.data;
  },

  /**
   * Verify payment after Razorpay checkout
   */
  verifyPayment: async (paymentData: VerifyPaymentRequest) => {
    const response = await api.post('/payments/verify', paymentData);
    return response.data;
  },

  /**
   * Get payment details for a booking
   */
  getPaymentDetails: async (bookingId: number): Promise<PaymentDetails> => {
    const response = await api.get(`/payments/${bookingId}`);
    return response.data.data;
  },

  /**
   * Process refund (Admin only)
   */
  processRefund: async (
    bookingId: number,
    refundAmount: number,
    reason: string
  ) => {
    const response = await api.post('/payments/refund', {
      bookingId,
      refundAmount,
      reason,
    });
    return response.data;
  },
};
