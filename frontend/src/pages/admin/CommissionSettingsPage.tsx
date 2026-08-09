import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../config/api';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

interface CommissionRate {
  skillLevel: string;
  commissionRate: number;
}

interface CommissionHistory {
  id: number;
  skillLevel: string;
  currentRate: number;
  oldRate: number;
  updatedAt: string;
  changedBy: string;
}

const CommissionSettingsPage = () => {
  const [rates, setRates] = useState<CommissionRate[]>([]);
  const [history, setHistory] = useState<CommissionHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Record<string, number>>({});
  const { theme } = useTheme();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ratesRes, historyRes] = await Promise.all([
        api.get('/admin/commission/rates'),
        api.get('/admin/commission/history'),
      ]);

      const ratesData = ratesRes.data.data || ratesRes.data;
      const historyData = historyRes.data.data || historyRes.data;

      setRates(ratesData);
      setHistory(historyData);

     
      const initialData: Record<string, number> = {};
      ratesData.forEach((rate: CommissionRate) => {
        initialData[rate.skillLevel] = rate.commissionRate;
      });
      setFormData(initialData);
    } catch (error: any) {
      console.error('Error fetching commission data:', error);
      toast.error(error.message || 'Failed to load commission data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (skillLevel: string, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setFormData((prev) => ({
        ...prev,
        [skillLevel]: numValue,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const ratesArray = Object.entries(formData).map(([skillLevel, commissionRate]) => ({
        skillLevel,
        commissionRate,
      }));

      await api.post('/admin/commission/update', { rates: ratesArray });
      toast.success('Commission rates updated successfully');
      
      // Refresh data
      setTimeout(() => {
        fetchData();
      }, 1000);
    } catch (error: any) {
      console.error('Error updating commission rates:', error);
      toast.error(error.message || 'Failed to update commission rates');
    } finally {
      setSaving(false);
    }
  };

  const getSkillLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      BRONZE: 'text-orange-600 dark:text-orange-400',
      SILVER: 'text-gray-500 dark:text-gray-400',
      GOLD: 'text-yellow-500 dark:text-yellow-400',
      PLATINUM: 'text-blue-400 dark:text-blue-300',
      DIAMOND: 'text-cyan-400 dark:text-cyan-300',
    };
    return colors[level] || 'text-gray-700 dark:text-gray-300';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF6A3D]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <style>{`
        /* Custom slider styles */
        input[type="range"].slider {
          -webkit-appearance: none;
          appearance: none;
        }
        
        input[type="range"].slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #FF6A3D;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          transition: all 0.2s ease;
        }
        
        input[type="range"].slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 3px 6px rgba(255, 106, 61, 0.4);
        }
        
        input[type="range"].slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #FF6A3D;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          transition: all 0.2s ease;
        }
        
        input[type="range"].slider::-moz-range-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 3px 6px rgba(255, 106, 61, 0.4);
        }
      `}</style>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Commission Rate Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage commission rates for different skill levels
          </p>
        </div>

        {/* Warning Banner */}
        <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 flex items-start gap-3">
          <svg
            className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <p className="text-yellow-800 dark:text-yellow-200 text-sm">
            Changing rates will apply to all future bookings. Existing bookings are not affected.
          </p>
        </div>

        {/* Commission Rates Form */}
        <div className="bg-white dark:bg-[#1E1F26] rounded-lg shadow-sm border border-gray-200 dark:border-[#2A2D3A] mb-6">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Commission Rates
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {rates.map((rate) => {
                  const sliderValue = formData[rate.skillLevel] || 0;
                  const trackColor = theme === 'dark' ? '#2A2D3A' : '#e5e7eb';
                  
                  return (
                    <div
                      key={rate.skillLevel}
                      className="p-4 bg-gray-50 dark:bg-[#151821] rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-lg font-semibold ${getSkillLevelColor(rate.skillLevel)}`}>
                          {rate.skillLevel}
                        </span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Current: <span className="font-semibold">{rate.commissionRate}%</span>
                          </span>
                          <span className="text-lg font-bold text-[#FF6A3D] min-w-[60px] text-right">
                            {sliderValue.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-gray-500 dark:text-gray-400 w-8">0%</span>
                        <div className="flex-1 relative">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="0.5"
                            value={sliderValue}
                            onChange={(e) => handleInputChange(rate.skillLevel, e.target.value)}
                            className="w-full h-2 rounded-lg appearance-none cursor-pointer slider"
                            style={{
                              background: `linear-gradient(to right, #FF6A3D 0%, #FF6A3D ${sliderValue}%, ${trackColor} ${sliderValue}%, ${trackColor} 100%)`
                            }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400 w-10 text-right">100%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF5528] disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                  {saving ? 'Saving...' : 'Save All Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-white dark:bg-[#1E1F26] rounded-lg shadow-sm border border-gray-200 dark:border-[#2A2D3A]">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Recent Changes
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-[#2A2D3A]">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Skill Level
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Rate Change
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Changed By
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record) => (
                    <tr
                      key={record.id}
                      className="border-b border-gray-100 dark:border-[#2A2D3A] last:border-0"
                    >
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                        {new Date(record.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-sm font-semibold ${getSkillLevelColor(record.skillLevel)}`}>
                          {record.skillLevel}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-sm font-mono ${
                            record.oldRate > record.currentRate
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {record.oldRate}% → {record.currentRate}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                        {record.changedBy}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CommissionSettingsPage;
