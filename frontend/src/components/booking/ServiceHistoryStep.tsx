import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

interface ServiceHistoryStepProps {
  value: string;
  onChange: (value: string) => void;
}

const ServiceHistoryStep: React.FC<ServiceHistoryStepProps> = ({ value, onChange }) => {
  const options = [
    { id: 'never', label: 'Never', description: 'First time professional service' },
    { id: 'less-3-months', label: 'Less than 3 months', description: 'Recent service' },
    { id: '3-6-months', label: '3-6 months ago', description: 'Regular maintenance' },
    { id: '6-12-months', label: '6-12 months ago', description: 'Periodic service' },
    { id: 'more-1-year', label: 'More than 1 year', description: 'Long overdue' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Service History</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        When was the last professional service done?
      </p>

      <div className="space-y-3">
        {options.map((option) => (
          <motion.button
            key={option.id}
            onClick={() => onChange(option.id)}
            className={`
              w-full p-4 rounded-xl border-2 text-left transition-all
              ${
                value === option.id
                  ? 'border-[#FF6A3D] bg-[#FF6A3D]/10'
                  : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] hover:border-[#FF6A3D]/50'
              }
            `}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div className="flex items-center gap-4">
              <div
                className={`
                  w-5 h-5 rounded-full border-2 flex items-center justify-center
                  ${
                    value === option.id
                      ? 'border-[#FF6A3D]'
                      : 'border-gray-200 dark:border-[#2A2D3A]'
                  }
                `}
              >
                {value === option.id && (
                  <div className="w-3 h-3 rounded-full bg-[#FF6A3D]" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{option.label}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
              </div>
              <Clock className="w-5 h-5 text-gray-500" />
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default ServiceHistoryStep;
