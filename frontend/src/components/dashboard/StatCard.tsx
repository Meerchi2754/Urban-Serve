import { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';

interface StatCardProps {
  icon: React.ReactElement;
  label: string;
  value: number | string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  accentColor?: string;
  isLoading?: boolean;
  delay?: number;
}

const StatCard = ({
  icon,
  label,
  value,
  trend,
  accentColor = '#FF6A3D',
  isLoading = false,
  delay = 0,
}: StatCardProps) => {
  const [displayValue, setDisplayValue] = useState<number>(0);
  const controls = useAnimation();

  // Count-up animation for numeric values
  useEffect(() => {
    if (typeof value === 'number' && !isLoading) {
      const duration = 600;
      const steps = 30;
      const increment = value / steps;
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= value) {
          setDisplayValue(value);
          clearInterval(timer);
        } else {
          setDisplayValue(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [value, isLoading]);

  // Entry animation
  useEffect(() => {
    controls.start({
      opacity: 1,
      transition: {
        duration: 0.4,
        delay,
        ease: 'easeOut',
      },
    });
  }, [controls, delay]);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl p-6">
        <div className="animate-pulse">
          <div className="w-12 h-12 bg-gray-100 dark:bg-[#1E1F26] rounded-lg mb-4" />
          <div className="h-4 bg-gray-200  dark:bg-[#1E1F26] rounded w-24 mb-3" />
          <div className="h-8 bg-gray-200  dark:bg-[#1E1F26] rounded w-32" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{opacity:1, y:10}}
      transition={{duration:0.2,ease:'easeOut'}}
      whileHover={{
        y: -2,
        transition: { duration: 0.2 },
      }}
      className="bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl p-6 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20 transition-shadow duration-200"
    >
      {/* Icon */}
      <div
        className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
        style={{
          background: `linear-gradient(135deg, ${accentColor}20, ${accentColor}10)`,
        }}
      >
        <div style={{ color: accentColor }}>{icon}</div>
      </div>

      {/* Label */}
      <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-2">{label}</p>

      {/* Value */}
      <div className="flex items-end justify-between">
        <motion.p
          className="text-3xl font-bold text-gray-900 dark:text-white"
          key={value}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 0.3 }}
        >
          {typeof value === 'number' ? displayValue.toLocaleString() : value}
        </motion.p>

        {/* Trend Indicator */}
        {trend && (
          <div
            className={`flex items-center gap-1 text-sm font-medium ${
              trend.isPositive ? 'text-[#2EE6A6]' : 'text-[#FF6A6A]'
            }`}
          >
            {trend.isPositive ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            )}
            <span>{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
