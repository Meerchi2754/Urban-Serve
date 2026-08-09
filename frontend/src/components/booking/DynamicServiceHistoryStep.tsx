import React from 'react';
import { motion } from 'framer-motion';
import type { CategoryQuestion } from '../../utils/categoryQuestions.util';

interface DynamicServiceHistoryStepProps {
  value: string;
  onChange: (value: string) => void;
  question: CategoryQuestion;
}

const DynamicServiceHistoryStep: React.FC<DynamicServiceHistoryStepProps> = ({
  value,
  onChange,
  question,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{question.question}</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">This helps us understand your service needs better</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {question.options?.map((option) => (
          <motion.button
            key={option.id}
            onClick={() => onChange(option.id)}
            className={`
              p-6 rounded-xl border-2 text-left transition-all
              ${
                value === option.id
                  ? 'border-[#2EE6A6] bg-[#2EE6A6]/10'
                  : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] hover:border-[#2EE6A6]/50'
              }
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-4">
              <div
                className={`
                  w-5 h-5 rounded-full border-2 flex items-center justify-center
                  ${
                    value === option.id
                      ? 'border-[#2EE6A6]'
                      : 'border-gray-200 dark:border-[#2A2D3A]'
                  }
                `}
              >
                {value === option.id && (
                  <div className="w-3 h-3 rounded-full bg-[#2EE6A6]" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{option.label}</h3>
                {option.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
                )}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default DynamicServiceHistoryStep;
