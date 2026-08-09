import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface RequirementsStepProps {
  value: string[];
  onChange: (value: string[]) => void;
}

const RequirementsStep: React.FC<RequirementsStepProps> = ({ value, onChange }) => {
  const requirements = [
    { id: 'pet-hair', label: 'Pet Hair', description: 'Pets in the house' },
    { id: 'heavy-stains', label: 'Heavy Stains', description: 'Stubborn stains present' },
    { id: 'high-dust', label: 'High Dust', description: 'Dusty environment' },
    { id: 'delicate-materials', label: 'Delicate Materials', description: 'Special care needed' },
    { id: 'outdoor-area', label: 'Outdoor Area', description: 'Balcony, terrace, garden' },
    { id: 'mold-mildew', label: 'Mold/Mildew', description: 'Moisture issues' },
  ];

  const toggleRequirement = (id: string) => {
    if (value.includes(id)) {
      onChange(value.filter((r) => r !== id));
    } else {
      onChange([...value, id]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Specific Requirements</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Select any special conditions (optional, but helps us serve you better)
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {requirements.map((req) => (
          <motion.button
            key={req.id}
            onClick={() => toggleRequirement(req.id)}
            className={`
              p-4 rounded-xl border-2 text-left transition-all
              ${
                value.includes(req.id)
                  ? 'border-[#2EE6A6] bg-[#2EE6A6]/10'
                  : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] hover:border-[#2EE6A6]/50'
              }
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-start gap-3">
              <div
                className={`
                  w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5
                  ${
                    value.includes(req.id)
                      ? 'border-[#2EE6A6] bg-[#2EE6A6]'
                      : 'border-gray-200 dark:border-[#2A2D3A]'
                  }
                `}
              >
                {value.includes(req.id) && <Check className="w-4 h-4 text-[#0E0F12]" />}
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">{req.label}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{req.description}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <p className="text-sm text-gray-500 mt-4">
        Selected: {value.length} requirement{value.length !== 1 ? 's' : ''}
      </p>
    </motion.div>
  );
};

export default RequirementsStep;
