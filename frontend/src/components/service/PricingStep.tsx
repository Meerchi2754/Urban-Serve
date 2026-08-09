import React from 'react';
import { motion } from 'framer-motion';
import { FileText, IndianRupeeIcon } from 'lucide-react';

interface PricingStepProps {
  data: {
    basePrice: string;
    pricingNote: string;
  };
  onChange: (field: string, value: string) => void;
}

const PricingStep: React.FC<PricingStepProps> = ({ data, onChange }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Pricing</h2>
        <p className="text-gray-500 dark:text-gray-400">Set your service pricing</p>
      </div>

      {/* Base Price */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Base Price (₹) <span className="text-[#FF6A3D]">*</span>
        </label>
        <div className="relative">
          <IndianRupeeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="number"
            min="0"
            step="0.01"
            value={data.basePrice}
            onChange={(e) => onChange('basePrice', e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
            placeholder="1500"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">Enter your starting price for this service</p>
      </div>

      {/* Pricing Note */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Pricing Note (Optional)
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
          <textarea
            rows={4}
            value={data.pricingNote}
            onChange={(e) => onChange('pricingNote', e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
            placeholder="e.g., Price varies based on home size, per session, per room, includes materials"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Add any additional pricing information or conditions
        </p>
      </div>

      {/* Pricing Examples */}
      <div className="bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Pricing Tips</h3>
        <ul className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
          <li>• Research competitor pricing in your area</li>
          <li>• Consider your experience and skill level</li>
          <li>• Factor in materials and travel costs</li>
          <li>• Be transparent about additional charges</li>
        </ul>
      </div>
    </motion.div>
  );
};

export default PricingStep;
