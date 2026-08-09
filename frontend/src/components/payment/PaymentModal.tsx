import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, CheckCircle, AlertCircle } from 'lucide-react';
import PaymentButton from './PaymentButton';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: number;
  amount: number; // This is now finalPayableAmount (after loyalty discount)
  onSuccess?: (bookingId: number) => void;
  userDetails?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  originalAmount?: number;
  discountAmount?: number;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  bookingId,
  amount,
  onSuccess,
  userDetails,
  originalAmount,
  discountAmount,
}) => {
  const handleSuccess = (bookingId: number) => {
    onSuccess?.(bookingId);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl max-w-md w-full p-6 shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Payment</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:bg-[#1E2029] rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              {/* Booking Info */}
              <div className="bg-gray-100 dark:bg-[#1E2029] rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <CreditCard className="w-5 h-5 text-[#FF6A3D]" />
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Booking #{bookingId}</span>
                </div>

                <div className="space-y-3">
                  {/* Original Amount (if discount applies) */}
                  {discountAmount && discountAmount > 0 ? (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Original Amount</span>
                        <span className="text-gray-300">
                          ₹{originalAmount?.toLocaleString('en-IN') || amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#2EE6A6]">Loyalty Discount</span>
                        <span className="text-[#2EE6A6]">
                          -₹{discountAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="border-t border-gray-200 dark:border-[#2A2D3A] my-2"></div>
                    </>
                  ) : null}

                  {/* Total */}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-900 dark:text-white font-semibold">Amount to Pay</span>
                    <span className="text-[#FF6A3D] font-bold text-xl">
                      ₹{amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div className="bg-gray-100 dark:bg-[#1E2029] rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2EE6A6] flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-gray-300">
                    <p className="font-semibold text-gray-900 dark:text-white mb-1">Secure Payment</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Your payment is secured by Razorpay. We accept UPI, Cards, Net Banking, and Wallets.
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Button */}
              <PaymentButton
                bookingId={bookingId}
                amount={amount}
                onSuccess={handleSuccess}
                onError={() => {}}
                userDetails={userDetails}
                className="w-full"
              />

              {/* Test Mode Notice */}
              {import.meta.env.DEV && (
                <div className="mt-4 flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-yellow-500">
                    Test Mode: Use card 4111 1111 1111 1111, any future expiry, CVV 123
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PaymentModal;
