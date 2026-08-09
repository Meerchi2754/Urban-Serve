import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Loader2 } from 'lucide-react';
import { bookingService } from '../../services/booking.service';

interface SchedulingStepProps {
  serviceId: number;
  scheduledDate: string;
  scheduledTime: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
}

const SchedulingStep: React.FC<SchedulingStepProps> = ({
  serviceId,
  scheduledDate,
  scheduledTime,
  onDateChange,
  onTimeChange,
}) => {
  const [busySlots, setBusySlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const timeSlots = [
    '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
    '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
    '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM',
  ];

  useEffect(() => {
    if (scheduledDate && serviceId) {
      fetchBusySlots();
    }
  }, [scheduledDate, serviceId]);

  const fetchBusySlots = async () => {
    try {
      setIsLoading(true);
      const slots = await bookingService.getBusySlots(serviceId, scheduledDate);
      setBusySlots(slots);
      
      // If currently selected time is now busy, reset it
      if (slots.includes(scheduledTime)) {
        onTimeChange('');
      }
    } catch (error) {
      console.error('Failed to fetch busy slots:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get minimum date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  // Get maximum date (3 months from now)
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 3);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Scheduling</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Choose your preferred date and time
      </p>

      {/* Date Picker */}
      <div className="mb-8">
        <label className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold mb-3">
          <Calendar className="w-5 h-5 text-[#FF6A3D]" />
          Select Date
        </label>
        <input
          type="date"
          value={scheduledDate}
          onChange={(e) => onDateChange(e.target.value)}
          min={minDate}
          max={maxDateStr}
          className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
        />
        <p className="text-xs text-gray-500 mt-2">
          Available from tomorrow to 3 months ahead
        </p>
      </div>

      {/* Time Slot Picker */}
      <div className="relative">
        <label className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold mb-3">
          <Clock className="w-5 h-5 text-[#FF6A3D]" />
          Select Time Slot
          {isLoading && <Loader2 className="w-4 h-4 text-[#FF6A3D] animate-spin ml-2" />}
        </label>
        
        {!scheduledDate ? (
          <div className="p-8 text-center bg-gray-100 dark:bg-[#1E2029] border border-dashed border-gray-200 dark:border-[#2A2D3A] rounded-xl">
            <p className="text-gray-500">Please select a date first</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {timeSlots.map((slot) => {
              const isBusy = busySlots.includes(slot);
              return (
                <motion.button
                  key={slot}
                  disabled={isBusy || isLoading}
                  onClick={() => onTimeChange(slot)}
                  className={`
                    px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all relative overflow-hidden
                    ${
                      scheduledTime === slot
                        ? 'border-[#FF6A3D] bg-[#FF6A3D] text-white shadow-lg shadow-[#FF6A3D]/20'
                        : isBusy
                        ? 'border-gray-200 dark:border-[#2A2D3A] bg-[#15171E] text-gray-600 cursor-not-allowed opacity-50'
                        : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] text-gray-300 hover:border-[#FF6A3D]/50'
                    }
                  `}
                  whileHover={!isBusy && !isLoading ? { scale: 1.02 } : {}}
                  whileTap={!isBusy && !isLoading ? { scale: 0.98 } : {}}
                >
                  {slot}
                  {isBusy && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-900 dark:text-white/50 rotate-[-15deg]">Booked</span>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Summary */}
      {scheduledDate && scheduledTime && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-4 bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 rounded-lg flex items-center gap-3"
        >
          <div className="w-10 h-10 bg-[#2EE6A6]/20 rounded-full flex items-center justify-center">
            <Clock className="w-5 h-5 text-[#2EE6A6]" />
          </div>
          <p className="text-sm text-gray-300">
            <span className="font-semibold text-[#2EE6A6]">Scheduled for:</span>{' '}
            {new Date(scheduledDate).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}{' '}
            at <span className="text-gray-900 dark:text-white font-bold">{scheduledTime}</span>
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SchedulingStep;
