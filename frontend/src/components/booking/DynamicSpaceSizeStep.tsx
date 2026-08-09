import React from 'react';
import { motion } from 'framer-motion';
import { Home, Building, Building2, Warehouse, Wind, Droplet, Zap } from 'lucide-react';
import type { CategoryQuestion } from '../../utils/categoryQuestions.util';

interface DynamicSpaceSizeStepProps {
  value: string;
  onChange: (value: string) => void;
  question: CategoryQuestion;
}

const iconMap: { [key: string]: any } = {
  Home,
  Building,
  Building2,
  Warehouse,
  Wind,
  Droplet,
  Zap,
};

const DynamicSpaceSizeStep: React.FC<DynamicSpaceSizeStepProps> = ({ value, onChange, question }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{question.question}</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Select the option that best describes your needs</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {question.options?.map((option) => {
          const IconComponent = option.icon ? iconMap[option.icon] || Home : Home;
          
          return (
            <motion.button
              key={option.id}
              onClick={() => onChange(option.id)}
              className={`
                p-6 rounded-xl border-2 text-left transition-all
                ${
                  value === option.id
                    ? 'border-[#FF6A3D] bg-[#FF6A3D]/10'
                    : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] hover:border-[#FF6A3D]/50'
                }
              `}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`
                    p-3 rounded-lg
                    ${value === option.id ? 'bg-[#FF6A3D]' : 'bg-[#2A2D3A]'}
                  `}
                >
                  <IconComponent
                    className={`w-6 h-6 ${value === option.id ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{option.label}</h3>
                  {option.description && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
};

export default DynamicSpaceSizeStep;
