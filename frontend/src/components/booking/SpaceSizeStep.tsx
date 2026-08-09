import React from 'react';
import { motion } from 'framer-motion';
import { Home, Building, Building2, Warehouse } from 'lucide-react';

interface SpaceSizeStepProps {
  value: string;
  onChange: (value: 'small' | 'medium' | 'large' | 'extra-large') => void;
}

const SpaceSizeStep: React.FC<SpaceSizeStepProps> = ({ value, onChange }) => {
  const sizes = [
    {
      id: 'small',
      label: 'Small',
      description: 'Up to 500 sq ft',
      icon: Home,
      examples: 'Studio apartment, small room',
    },
    {
      id: 'medium',
      label: 'Medium',
      description: '500 - 1000 sq ft',
      icon: Building,
      examples: '1-2 BHK apartment',
    },
    {
      id: 'large',
      label: 'Large',
      description: '1000 - 2000 sq ft',
      icon: Building2,
      examples: '3-4 BHK apartment, villa',
    },
    {
      id: 'extra-large',
      label: 'Extra Large',
      description: 'Over 2000 sq ft',
      icon: Warehouse,
      examples: 'Large villa, commercial space',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Space Details</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Select the size of the area to be serviced</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sizes.map((size) => (
          <motion.button
            key={size.id}
            onClick={() => onChange(size.id as any)}
            className={`
              p-6 rounded-xl border-2 text-left transition-all
              ${
                value === size.id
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
                  ${value === size.id ? 'bg-[#FF6A3D]' : 'bg-[#2A2D3A]'}
                `}
              >
                <size.icon
                  className={`w-6 h-6 ${value === size.id ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}
                />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{size.label}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{size.description}</p>
                <p className="text-xs text-gray-500">{size.examples}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default SpaceSizeStep;
