import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Calendar } from 'lucide-react';

interface AvailabilityStepProps {
  data: {
    minBookingHours: string;
  };
  onChange: (field: string, value: string) => void;
}

const AvailabilityStep: React.FC<AvailabilityStepProps> = ({ data, onChange }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Availability</h2>
        <p className="text-gray-500 dark:text-gray-400">Set your booking requirements</p>
      </div>

      {/* Minimum Booking Notice */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Minimum Booking Notice (Hours) <span className="text-[#FF6A3D]">*</span>
        </label>
        <div className="relative">
          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="number"
            min="1"
            value={data.minBookingHours}
            onChange={(e) => onChange('minBookingHours', e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
            placeholder="24"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          How many hours in advance do customers need to book?
        </p>
      </div>

      {/* Common Options */}
      <div>
        <p className="text-sm font-medium text-gray-300 mb-3">Quick Select</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: '2 hours', value: '2' },
            { label: '6 hours', value: '6' },
            { label: '24 hours', value: '24' },
            { label: '48 hours', value: '48' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange('minBookingHours', option.value)}
              className={`
                px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all
                ${
                  data.minBookingHours === option.value
                    ? 'border-[#FF6A3D] bg-[#FF6A3D]/10 text-[#FF6A3D]'
                    : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] text-gray-500 dark:text-gray-400 hover:border-[#FF6A3D]/50'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-[#2EE6A6] flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Booking Notice Tips</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Consider your preparation time, travel distance, and schedule flexibility when setting
              your minimum booking notice. Shorter notice periods may attract more bookings but
              require more flexibility.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AvailabilityStep;
