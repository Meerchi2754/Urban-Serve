import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Plus, X } from 'lucide-react';

interface LocationStepProps {
  data: {
    city: string;
    serviceAreas: string[];
    maxDistance: string;
  };
  onChange: (field: string, value: any) => void;
}

const LocationStep: React.FC<LocationStepProps> = ({ data, onChange }) => {
  const [currentArea, setCurrentArea] = useState('');

  const addServiceArea = () => {
    if (currentArea && !data.serviceAreas.includes(currentArea)) {
      onChange('serviceAreas', [...data.serviceAreas, currentArea]);
      setCurrentArea('');
    }
  };

  const removeServiceArea = (area: string) => {
    onChange('serviceAreas', data.serviceAreas.filter((a) => a !== area));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Location & Service Area</h2>
        <p className="text-gray-500 dark:text-gray-400">Define where you provide your services</p>
      </div>

      {/* City */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          City <span className="text-[#FF6A3D]">*</span>
        </label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            value={data.city}
            onChange={(e) => onChange('city', e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
            placeholder="e.g., Mumbai, Delhi, Bangalore"
          />
        </div>
      </div>

      {/* Service Areas */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Service Areas (Optional)
        </label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={currentArea}
            onChange={(e) => setCurrentArea(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addServiceArea())}
            className="flex-1 px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
            placeholder="e.g., Andheri, Bandra, Juhu"
          />
          <button
            type="button"
            onClick={addServiceArea}
            className="px-6 py-3 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.serviceAreas.map((area) => (
            <span
              key={area}
              className="px-3 py-1 bg-[#2EE6A6]/20 text-[#2EE6A6] rounded-full text-sm flex items-center gap-2"
            >
              {area}
              <button
                type="button"
                onClick={() => removeServiceArea(area)}
                className="hover:text-gray-900 dark:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </span>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Specify neighborhoods or localities you serve
        </p>
      </div>

      {/* Max Distance */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Maximum Travel Distance (km) (Optional)
        </label>
        <input
          type="number"
          min="0"
          value={data.maxDistance}
          onChange={(e) => onChange('maxDistance', e.target.value)}
          className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
          placeholder="e.g., 10, 20, 50"
        />
        <p className="text-xs text-gray-500 mt-1">
          How far are you willing to travel for this service?
        </p>
      </div>

      {/* Quick Select Distance */}
      <div>
        <p className="text-sm font-medium text-gray-300 mb-3">Quick Select Distance</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: '5 km', value: '5' },
            { label: '10 km', value: '10' },
            { label: '20 km', value: '20' },
            { label: '50 km', value: '50' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange('maxDistance', option.value)}
              className={`
                px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all
                ${
                  data.maxDistance === option.value
                    ? 'border-[#2EE6A6] bg-[#2EE6A6]/10 text-[#2EE6A6]'
                    : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] text-gray-500 dark:text-gray-400 hover:border-[#2EE6A6]/50'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg p-4">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-[#FF6A3D] flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Location Tips</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Being specific about your service areas helps customers find you more easily and
              ensures you only receive bookings within your preferred range.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default LocationStep;
