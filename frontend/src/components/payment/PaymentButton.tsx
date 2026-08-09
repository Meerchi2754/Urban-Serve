import React from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Loader2 } from 'lucide-react';
import { useRazorpay } from '../../hooks/useRazorpay';

interface PaymentButtonProps {
  bookingId: number;
  amount: number;
  onSuccess?: (bookingId: number) => void;
  onError?: () => void;
  userDetails?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  className?: string;
  disabled?: boolean;
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  bookingId,
  amount,
  onSuccess,
  onError,
  userDetails,
  className = '',
  disabled = false,
}) => {
  const { initiatePayment, isProcessing } = useRazorpay();

  const handlePayment = async () => {
    const result = await initiatePayment(bookingId, userDetails);
    
    if (result.success) {
      onSuccess?.(bookingId);
    } else {
      onError?.();
    }
  };

  return (
    <motion.button
      onClick={handlePayment}
      disabled={disabled || isProcessing}
      className={`
        flex items-center justify-center gap-2 px-6 py-3 rounded-lg
        bg-gradient-to-r from-[#FF6A3D] to-[#FF8C42]
        text-white font-semibold
        hover:shadow-lg hover:shadow-[#FF6A3D]/20
        disabled:opacity-50 disabled:cursor-not-allowed
        transition-all duration-300
        ${className}
      `}
      whileHover={{ scale: disabled || isProcessing ? 1 : 1.02 }}
      whileTap={{ scale: disabled || isProcessing ? 1 : 0.98 }}
    >
      {isProcessing ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          <CreditCard className="w-5 h-5" />
          <span>Pay ₹{amount.toLocaleString('en-IN')}</span>
        </>
      )}
    </motion.button>
  );
};

export default PaymentButton;
