import React from 'react';
import { motion } from 'framer-motion';
import { XCircle, Home, RotateCcw } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const PaymentFailedPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full"
      >
        {/* Error Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="flex justify-center mb-6"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-red-500 blur-3xl opacity-30 rounded-full" />
            <XCircle className="w-24 h-24 text-red-500 relative" />
          </div>
        </motion.div>

        {/* Error Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
            Payment Failed
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            Your payment could not be processed
          </p>
          {bookingId && (
            <p className="text-gray-500 font-semibold mt-2">
              Booking ID: #{bookingId}
            </p>
          )}
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <h3 className="text-gray-900 dark:text-white font-semibold mb-3">Common Reasons</h3>
          <ul className="space-y-3 text-gray-300 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-red-500 mt-1">•</span>
              <span>Insufficient balance in your account</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500 mt-1">•</span>
              <span>Incorrect card details or expired card</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500 mt-1">•</span>
              <span>Payment gateway timeout or network issue</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500 mt-1">•</span>
              <span>Transaction declined by your bank</span>
            </li>
          </ul>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3"
        >
          <button
            onClick={() => navigate(-1)}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            Try Again
          </button>
          <button
            onClick={() => navigate('/consumer/dashboard')}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-[#252834] text-white font-semibold rounded-lg transition-colors border border-gray-200 dark:border-[#2A2D3A]"
          >
            <Home className="w-5 h-5" />
            Dashboard
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default PaymentFailedPage;
