import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Star, Sparkles } from 'lucide-react';

interface DesiredOutcomeStepProps {
  value: string;
  onChange: (value: 'quick-refresh' | 'standard-clean' | 'deep-hygiene') => void;
}

const DesiredOutcomeStep: React.FC<DesiredOutcomeStepProps> = ({ value, onChange }) => {
  const outcomes = [
    {
      id: 'quick-refresh',
      label: 'Quick Refresh',
      duration: '1-2 hours',
      description: 'Light cleaning and tidying up',
      icon: Zap,
      color: '#2EE6A6',
    },
    {
      id: 'standard-clean',
      label: 'Standard Clean',
      duration: '3-4 hours',
      description: 'Thorough cleaning of all areas',
      icon: Star,
      color: '#FF6A3D',
    },
    {
      id: 'deep-hygiene',
      label: 'Deep Hygiene',
      duration: '6+ hours',
      description: 'Intensive deep cleaning and sanitization',
      icon: Sparkles,
      color: '#8B5CF6',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Desired Outcome</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        What level of service do you need?
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {outcomes.map((outcome) => (
          <motion.button
            key={outcome.id}
            onClick={() => onChange(outcome.id as any)}
            className={`
              p-6 rounded-xl border-2 text-center transition-all
              ${
                value === outcome.id
                  ? 'border-[#FF6A3D] bg-[#FF6A3D]/10'
                  : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] hover:border-[#FF6A3D]/50'
              }
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="flex flex-col items-center">
              <div
                className={`
                  p-4 rounded-full mb-4
                  ${value === outcome.id ? 'bg-[#FF6A3D]' : 'bg-[#2A2D3A]'}
                `}
              >
                <outcome.icon
                  className={`w-8 h-8 ${value === outcome.id ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}
                />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{outcome.label}</h3>
              <p className="text-sm text-[#FF6A3D] font-semibold mb-2">{outcome.duration}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{outcome.description}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default DesiredOutcomeStep;
