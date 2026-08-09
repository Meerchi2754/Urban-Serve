import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp } from 'lucide-react';

interface PriceCalculatorProps {
  basePrice: number;
  briefData: {
    spaceSize: string;
    requirements: string[];
    desiredOutcome: string;
  };
}

const PriceCalculator: React.FC<PriceCalculatorProps> = ({ basePrice, briefData }) => {
  const calculation = useMemo(() => {
    let total = basePrice;
    const breakdown = [];

    // Base cost
    breakdown.push({
      label: 'Base Cost',
      value: basePrice,
      multiplier: 1,
    });

    // Space size multiplier
    const sizeMultipliers: Record<string, number> = {
      // Cleaning & Pest Control
      small: 1.0,
      medium: 1.3,
      large: 1.6,
      'extra-large': 2.0,

      // AC Services
      '1-unit': 1.0,
      '2-units': 2.0,
      '3-units': 3.0,
      '4-plus': 4.0,

      // Plumbing
      bathroom: 1.0,
      kitchen: 1.2,
      multiple: 2.0,
      outdoor: 1.5,

      // Electrical, Painting & Others
      'single-point': 1.0,
      room: 1.5,
      'single-room': 1.0,
      'multiple-rooms': 2.5,
      'full-house': 5.0,
      exterior: 3.0,
    };
    const sizeMultiplier = sizeMultipliers[briefData.spaceSize] || sizeMultipliers[briefData.spaceSize?.toLowerCase()] || 1.0;
    if (briefData.spaceSize) {
      const sizeAdjustment = basePrice * (sizeMultiplier - 1);
      total += sizeAdjustment;
      breakdown.push({
        label: 'Size Adjustment',
        value: sizeAdjustment,
        multiplier: sizeMultiplier,
      });
    }

    // Requirements factor
    if (briefData.requirements.length > 0) {
      const requirementsFactor = briefData.requirements.length * 0.1;
      const requirementsAdjustment = basePrice * requirementsFactor;
      total += requirementsAdjustment;
      breakdown.push({
        label: `Requirements (${briefData.requirements.length})`,
        value: requirementsAdjustment,
        multiplier: 1 + requirementsFactor,
      });
    }

    // Outcome multiplier
    const outcomeMultipliers: Record<string, number> = {
      // Cleaning
      'quick-refresh': 1.0,
      'standard-clean': 1.2,
      'deep-hygiene': 1.5,

      // AC Services
      'basic-service': 1.0,
      'deep-service': 1.5,
      repair: 1.2,

      // Plumbing & Electrical & Appliance Repair
      'quick-fix': 1.0,
      'standard-repair': 1.5,
      'major-work': 2.5,
      inspection: 1.0,
      installation: 2.0,
      diagnosis: 1.0,
      maintenance: 1.2,

      // Carpentry
      minor: 1.0,
      moderate: 1.5,
      major: 2.5,

      // Painting
      basic: 1.0,
      premium: 1.8,
      luxury: 2.5,

      // Pest Control
      general: 1.0,
      intensive: 1.5,
      'eco-friendly': 1.3,
    };
    const outcomeMultiplier = outcomeMultipliers[briefData.desiredOutcome] || outcomeMultipliers[briefData.desiredOutcome?.toLowerCase()] || 1.0;
    if (briefData.desiredOutcome && outcomeMultiplier > 1.0) {
      const outcomeAdjustment = basePrice * (outcomeMultiplier - 1);
      total += outcomeAdjustment;
      breakdown.push({
        label: 'Outcome Level',
        value: outcomeAdjustment,
        multiplier: outcomeMultiplier,
      });
    }

    return {
      breakdown,
      total: Math.round(total * 100) / 100,
    };
  }, [basePrice, briefData]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 sticky top-8"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Calculator className="w-5 h-5 text-[#FF6A3D]" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Price Calculator</h3>
      </div>

      {/* Breakdown */}
      <div className="space-y-3 mb-6">
        {calculation.breakdown.map((item, index) => (
          <div key={index} className="flex justify-between items-center">
            <span className="text-sm text-gray-500 dark:text-gray-400">{item.label}</span>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {item.value > 0 ? '+' : ''}₹{item.value.toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="pt-4 border-t border-gray-200 dark:border-[#2A2D3A]">
        <div className="flex justify-between items-center mb-4">
          <span className="text-base font-semibold text-gray-900 dark:text-white">Estimated Total</span>
          <span className="text-2xl font-bold text-[#FF6A3D]">
            ₹{calculation.total.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Info */}
        <div className="flex items-start gap-2 p-3 bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 rounded-lg">
          <TrendingUp className="w-4 h-4 text-[#2EE6A6] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-gray-300">
            Final price may vary based on actual service requirements. Provider will confirm before starting.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default PriceCalculator;
