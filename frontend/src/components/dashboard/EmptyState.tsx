import { motion } from 'framer-motion';

interface EmptyStateProps {
  icon?: React.ReactElement;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const EmptyState = ({ icon, message, action }: EmptyStateProps) => {
  const defaultIcon = (
    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
      />
    </svg>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center py-12 text-center"
    >
      <div className="text-[#52525B] mb-4">{icon || defaultIcon}</div>
      <p className="text-gray-500 dark:text-[#A1A1AA] mb-4">{message}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-[#FF6A3D] text-white rounded-lg hover:bg-[#FF8C61] transition-colors font-medium text-sm"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
};

export default EmptyState;
