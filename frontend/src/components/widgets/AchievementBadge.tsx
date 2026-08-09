import { motion } from 'framer-motion';

interface Achievement {
  id: number;
  type: string;
  icon: string;
  isNew: boolean;
}

interface AchievementBadgeProps {
  achievement: Achievement;
}

const AchievementBadge = ({ achievement }: AchievementBadgeProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="relative inline-block"
    >
      <div className="w-16 h-16 bg-gradient-to-br from-[#FF6A3D] to-[#FF8C61] rounded-full flex items-center justify-center text-2xl">
        {achievement.icon}
      </div>
      {achievement.isNew && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 500 }}
          className="absolute -top-1 -right-1 w-5 h-5 bg-[#2EE6A6] rounded-full border-2 border-[#0F1014] flex items-center justify-center"
        >
          <span className="text-xs text-gray-900 dark:text-white font-bold">!</span>
        </motion.div>
      )}
    </motion.div>
  );
};

export default AchievementBadge;
