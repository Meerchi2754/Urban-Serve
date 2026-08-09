import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Star, Sparkles } from 'lucide-react';
import type { CategoryQuestion } from '../../utils/categoryQuestions.util';

interface DynamicDesiredOutcomeStepProps {
  value: string;
  onChange: (value: string) => void;
  question: CategoryQuestion;
}

const DynamicDesiredOutcomeStep: React.FC<DynamicDesiredOutcomeStepProps> = ({
  value,
  onChange,
  question,
}) => {
  const iconMap: { [key: string]: any } = {
    'quick-refresh': Zap,
    'standard-clean': Star,
    'deep-hygiene': Sparkles,
    'basic-service': Zap,
    'deep-service': Star,
    'repair': Sparkles,
    'quick-fix': Zap,
    'standard-repair': Star,
    'major-work': Sparkles,
    'inspection': Zap,
    'installation': Star,
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{question.question}</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Choose the service level that matches your needs</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {question.options?.map((option) => {
          const IconComponent = iconMap[option.id] || Star;
          
          return (
            <motion.button
              key={option.id}
              onClick={() => onChange(option.id)}
              className={`
                p-6 rounded-xl border-2 text-center transition-all
                ${
                  value === option.id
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
                    ${value === option.id ? 'bg-[#FF6A3D]' : 'bg-[#2A2D3A]'}
                  `}
                >
                  <IconComponent
                    className={`w-8 h-8 ${value === option.id ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}
                  />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{option.label}</h3>
                {option.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
};

export default DynamicDesiredOutcomeStep;
