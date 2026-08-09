import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import EmptyState from './EmptyState';
import LoadingState from './LoadingState.js';

interface BaseWidgetProps {
  title: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  emptyIcon?: React.ReactElement;
  emptyAction?: {
    label: string;
    onClick: () => void;
  };
  children: ReactNode;
  delay?: number;
}

const BaseWidget = ({
  title,
  action,
  isLoading = false,
  isEmpty = false,
  emptyMessage = 'No data available',
  emptyIcon,
  emptyAction,
  children,
  delay = 0,
}: BaseWidgetProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.5,
        delay,
        ease: 'easeOut',
      }}
      className="bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl overflow-hidden hover:border-[#FF6A3D]/30 transition-colors duration-300"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-[#1E1F26] flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        {action && (
          <button
            onClick={action.onClick}
            className="text-sm text-[#FF6A3D] hover:text-[#FF8C61] font-medium transition-colors"
          >
            {action.label}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {isLoading ? (
          <LoadingState />
        ) : isEmpty ? (
          <EmptyState
            icon={emptyIcon}
            message={emptyMessage}
            action={emptyAction}
          />
        ) : (
          children
        )}
      </div>
    </motion.div>
  );
};

export default BaseWidget;
