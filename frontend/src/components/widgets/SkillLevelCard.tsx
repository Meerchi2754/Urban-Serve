import { motion } from 'framer-motion';

interface SkillLevel {
  currentLevel: string;
  pointsEarned: number;
  pointsToNextLevel: number;
  nextLevel: string;
}

interface SkillLevelCardProps {
  skillLevel: SkillLevel;
  isLoading?: boolean;
}

const levelColors = {
  BRONZE: { from: '#CD7F32', to: '#B87333' },
  SILVER: { from: '#C0C0C0', to: '#A8A8A8' },
  GOLD: { from: '#FFD700', to: '#FFC700' },
  PLATINUM: { from: '#E5E4E2', to: '#D3D3D3' },
  DIAMOND: { from: '#B9F2FF', to: '#00CED1' },
};

const SkillLevelCard = ({ skillLevel, isLoading = false }: SkillLevelCardProps) => {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-100 dark:bg-[#1E1F26] rounded w-1/2" />
          <div className="h-12 bg-gray-100 dark:bg-[#1E1F26] rounded w-3/4" />
          <div className="h-4 bg-gray-100 dark:bg-[#1E1F26] rounded w-full" />
        </div>
      </div>
    );
  }

  const progress = ((skillLevel.pointsEarned || 0) / (skillLevel.pointsToNextLevel || 1)) * 100;
  const levelColor = levelColors[skillLevel.currentLevel as keyof typeof levelColors] || levelColors.BRONZE;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Skill Level</h3>
        <svg className="w-6 h-6 text-[#FF6A3D]" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      </div>

      {/* Current Level Badge */}
      <div className="mb-6">
        <div
          className="inline-block px-4 py-2 rounded-lg font-bold text-white shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${levelColor.from}, ${levelColor.to})`,
          }}
        >
          {skillLevel.currentLevel}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-500 dark:text-[#A1A1AA]">Progress to {skillLevel.nextLevel}</span>
          <span className="text-gray-900 dark:text-white font-medium">{Math.round(progress)}%</span>
        </div>
        <div className="h-3 bg-gray-100 dark:bg-[#1E1F26] rounded-full overflow-hidden relative">
          {/* Milestone Markers */}
          <div className="absolute inset-0 flex justify-between px-1">
            <div className="w-px h-full bg-[#2A2D3A]" style={{ marginLeft: '25%' }} />
            <div className="w-px h-full bg-[#2A2D3A]" style={{ marginLeft: '50%' }} />
            <div className="w-px h-full bg-[#2A2D3A]" style={{ marginLeft: '75%' }} />
          </div>
          {/* Progress Fill */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${levelColor.from}, ${levelColor.to})`,
            }}
          />
        </div>
      </div>

      {/* Points Info */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 dark:text-[#A1A1AA]">
          {(skillLevel.pointsEarned || 0).toLocaleString()} / {(skillLevel.pointsToNextLevel || 0).toLocaleString()} points
        </span>
        <span className="text-[#2EE6A6] font-medium">
          +{((skillLevel.pointsToNextLevel || 0) - (skillLevel.pointsEarned || 0)).toLocaleString()} needed
        </span>
      </div>
    </motion.div>
  );
};

export default SkillLevelCard;
