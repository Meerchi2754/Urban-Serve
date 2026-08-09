import Razorpay from 'razorpay';
import crypto from 'crypto';
import prisma from '../config/prisma';
import { PaymentStatus, BookingStatus } from '@prisma/client';

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export class PaymentService {
  /**
   * Create Razorpay order for a booking
   */
  static async createOrder(bookingId: number, userId: number) {
    try {
      // Fetch booking with relations
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          consumer: true,
          service: true,
          provider: true,
        },
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Verify booking belongs to user
      if (booking.consumerId !== userId) {
        throw new Error('Unauthorized: This booking does not belong to you');
      }

      // Check if already paid
      if (booking.paymentStatus === PaymentStatus.PAID) {
        throw new Error('Booking already paid');
      }

      // Check if provider has approved the booking
      if (booking.paymentStatus !== PaymentStatus.PENDING) {
        throw new Error('Payment not allowed. Provider must approve the booking first.');
      }

      // Use finalPayableAmount (after loyalty discount) for Razorpay charge
      // Fall back to totalAmount for backward compatibility with existing bookings
      const chargeableAmount = booking.finalPayableAmount ?? booking.totalAmount;

      // Create Razorpay order with the discounted amount
      const orderOptions = {
        amount: Math.round(chargeableAmount * 100), // Convert to paise
        currency: 'INR',
        receipt: `booking_${bookingId}_${Date.now()}`,
        notes: {
          bookingId: bookingId.toString(),
          consumerId: booking.consumerId.toString(),
          serviceId: booking.serviceId.toString(),
          providerId: booking.providerId.toString(),
          totalAmount: booking.totalAmount.toString(),
          loyaltyDiscount: (booking.loyaltyDiscountAmount || 0).toString(),
        },
      };

      const razorpayOrder = await razorpay.orders.create(orderOptions);

      // Update booking with Razorpay order ID
      await prisma.booking.update({
        where: { id: bookingId },
        data: {
          razorpayOrderId: razorpayOrder.id,
        },
      });

      return {
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        bookingId,
        keyId: process.env.RAZORPAY_KEY_ID,
        totalAmount: booking.totalAmount,
        loyaltyDiscountAmount: booking.loyaltyDiscountAmount || 0,
        finalPayableAmount: chargeableAmount,
      };
    } catch (error: any) {
      console.error('Razorpay order creation error:', error);
      
      // Provide more specific error messages
      if (error.statusCode === 401) {
        throw new Error('Razorpay authentication failed. Please check your API credentials in .env file.');
      }
      
      throw error;
    }
  }

  /**
   * Verify Razorpay payment signature
   */
  static async verifyPayment(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    userId: number
  ) {
    // Generate signature for verification
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    // Verify signature
    if (generatedSignature !== razorpaySignature) {
      throw new Error('Invalid payment signature');
    }

    // Find booking by Razorpay order ID
    const booking = await prisma.booking.findFirst({
      where: { razorpayOrderId },
      include: {
        consumer: true,
        service: true,
        provider: true,
      },
    });

    if (!booking) {
      throw new Error('Booking not found for this order');
    }

    // Verify booking belongs to user
    if (booking.consumerId !== userId) {
      throw new Error('Unauthorized: This booking does not belong to you');
    }

    // Update booking with payment details and deduct loyalty points
    const updatedBooking = await prisma.$transaction(async (tx) => {
      // Update booking status to ACCEPTED (payment confirmed after provider approval)
      const updated = await tx.booking.update({
        where: { id: booking.id },
        data: {
          paymentStatus: PaymentStatus.PAID,
          paymentId: razorpayPaymentId,
          status: BookingStatus.ACCEPTED, // Now confirmed after payment
        },
      });

      // Deduct loyalty points if they were used (deduction happens at payment time)
      if (booking.loyaltyPointsUsed > 0) {
        const wallet = await tx.loyaltyWallet.findUnique({
          where: { consumerId: booking.consumerId },
        });

        if (wallet) {
          // Deduct points from wallet
          await tx.loyaltyWallet.update({
            where: { id: wallet.id },
            data: {
              pointsBalance: { decrement: booking.loyaltyPointsUsed },
            },
          });

          // Create REDEEM loyalty transaction
          await tx.loyaltyTransaction.create({
            data: {
              walletId: wallet.id,
              bookingId: booking.id,
              points: -booking.loyaltyPointsUsed, // Negative for redemption
              type: 'REDEEM',
            },
          });
        }
      }

      // Award loyalty points based on totalAmount (original price, not discounted)
      // Points are always earned regardless of whether points were redeemed
      // Calculate points: 1 point per ₹10 spent (based on original totalAmount)
      const pointsEarned = Math.floor(booking.totalAmount / 10);

      if (pointsEarned > 0) {
        // Find or create loyalty wallet
        let wallet = await tx.loyaltyWallet.findUnique({
          where: { consumerId: booking.consumerId },
        });

        if (!wallet) {
          wallet = await tx.loyaltyWallet.create({
            data: {
              consumerId: booking.consumerId,
              pointsBalance: 0,
            },
          });
        }

        // Check if EARN transaction already exists for this booking
        // (REDEEM transaction may already exist from booking creation)
        const existingEarnTxn = await tx.loyaltyTransaction.findFirst({
          where: {
            walletId: wallet.id,
            bookingId: booking.id,
            type: 'EARN',
          },
        });

        if (!existingEarnTxn) {
          // Add points to wallet
          await tx.loyaltyWallet.update({
            where: { id: wallet.id },
            data: {
              pointsBalance: { increment: pointsEarned },
            },
          });

          // Create EARN loyalty transaction record
          // Note: bookingId is @unique on LoyaltyTransaction, but REDEEM
          // transaction already uses it — so we set bookingId to null for EARN
          // when a REDEEM transaction already links to this booking
          const existingRedeemTxn = await tx.loyaltyTransaction.findFirst({
            where: { bookingId: booking.id, type: 'REDEEM' },
          });

          await tx.loyaltyTransaction.create({
            data: {
              walletId: wallet.id,
              bookingId: existingRedeemTxn ? null : booking.id,
              points: pointsEarned,
              type: 'EARN',
            },
          });
        }
      }

      return updated;
    });

    return {
      success: true,
      bookingId: updatedBooking.id,
      paymentId: razorpayPaymentId,
      message: 'Payment verified successfully',
    };
  }

  /**
   * Process refund for a booking
   */
  static async processRefund(
    bookingId: number,
    refundAmount: number,
    reason: string,
    adminId: number
  ) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.paymentStatus !== PaymentStatus.PAID) {
      throw new Error('Booking is not paid, cannot refund');
    }

    if (!booking.paymentId) {
      throw new Error('Payment ID not found');
    }

    // Refund amount should be based on what was actually charged (finalPayableAmount)
    const actualPaidAmount = booking.finalPayableAmount ?? booking.totalAmount;

    // Create refund in Razorpay
    const refund = await razorpay.payments.refund(booking.paymentId, {
      amount: Math.round(Math.min(refundAmount, actualPaidAmount) * 100), // Convert to paise
      notes: {
        bookingId: bookingId.toString(),
        reason,
        processedBy: adminId.toString(),
      },
    });

    // Update booking status and restore loyalty points if redeemed
    const isFullRefund = refundAmount >= actualPaidAmount;
    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: bookingId },
        data: {
          paymentStatus: isFullRefund
            ? PaymentStatus.REFUNDED
            : PaymentStatus.PARTIALLY_REFUNDED,
          status: BookingStatus.CANCELLED,
          cancellationReason: reason,
        },
      });

      // If loyalty points were used, restore them to the wallet
      if (isFullRefund && booking.loyaltyPointsUsed > 0) {
        const wallet = await tx.loyaltyWallet.findUnique({
          where: { consumerId: booking.consumerId },
        });

        if (wallet) {
          // Restore points to wallet
          await tx.loyaltyWallet.update({
            where: { id: wallet.id },
            data: {
              pointsBalance: { increment: booking.loyaltyPointsUsed },
            },
          });

          // Create reverse EARN transaction for the refunded points
          await tx.loyaltyTransaction.create({
            data: {
              walletId: wallet.id,
              bookingId: null, // Original booking REDEEM transaction already holds the bookingId
              points: booking.loyaltyPointsUsed,
              type: 'EARN',
            },
          });
        }
      }
    });

    return {
      success: true,
      refundId: refund.id,
      amount: refundAmount,
      loyaltyPointsRestored: isFullRefund ? booking.loyaltyPointsUsed : 0,
      message: 'Refund processed successfully',
    };
  }

  /**
   * Get payment details for a booking
   */
  static async getPaymentDetails(bookingId: number, userId: number) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        consumer: true,
        service: true,
      },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Verify user has access
    if (booking.consumerId !== userId) {
      throw new Error('Unauthorized');
    }

    return {
      bookingId: booking.id,
      totalAmount: booking.totalAmount,
      loyaltyDiscountAmount: booking.loyaltyDiscountAmount || 0,
      finalPayableAmount: booking.finalPayableAmount ?? booking.totalAmount,
      amount: booking.finalPayableAmount ?? booking.totalAmount, // backward compat
      paymentStatus: booking.paymentStatus,
      paymentId: booking.paymentId,
      razorpayOrderId: booking.razorpayOrderId,
      loyaltyPointsUsed: booking.loyaltyPointsUsed,
      createdAt: booking.createdAt,
    };
  }
}
