import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Star,
  TrendingUp,
  Award,
  Target,
  Zap,
  Crown,
  Loader2,
  X,
  Lock,
  CheckCircle,
} from 'lucide-react';
import { achievementService, type SkillStats, type Achievement, type LeaderboardEntry } from '../../services/achievement.service';
import toast from 'react-hot-toast';

const SkillProgressionPage: React.FC = () => {
  const [skillStats, setSkillStats] = useState<SkillStats | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [currentRank, setCurrentRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [stats, achievementsData, leaderboardData] = await Promise.all([
        achievementService.getSkillStats(),
        achievementService.getAchievements(),
        achievementService.getLeaderboard(10),
      ]);
      setSkillStats(stats);
      setAchievements(achievementsData);
      setLeaderboard(leaderboardData.leaderboard);
      setCurrentRank(leaderboardData.currentProviderRank);
    } catch (error: any) {
      console.error('Failed to fetch skill data:', error);
      toast.error('Failed to load skill progression data');
    } finally {
      setLoading(false);
    }
  };

  const getLevelIcon = (level: number) => {
    switch (level) {
      case 1:
        return <Target className="w-8 h-8" />;
      case 2:
        return <Zap className="w-8 h-8" />;
      case 3:
        return <Star className="w-8 h-8" />;
      case 4:
        return <Award className="w-8 h-8" />;
      case 5:
        return <Crown className="w-8 h-8" />;
      default:
        return <Target className="w-8 h-8" />;
    }
  };

  const getLevelColor = (level: number) => {
    switch (level) {
      case 1:
        return 'from-gray-500 to-gray-600';
      case 2:
        return 'from-blue-500 to-blue-600';
      case 3:
        return 'from-purple-500 to-purple-600';
      case 4:
        return 'from-orange-500 to-orange-600';
      case 5:
        return 'from-yellow-400 to-yellow-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  if (!skillStats) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">Failed to load skill data</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Skill Progression</h1>
          <p className="text-gray-500 dark:text-gray-400">Track your growth and unlock achievements</p>
        </motion.div>

        {/* Current Level Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`bg-gradient-to-br ${getLevelColor(
            skillStats.currentLevel.level
          )} rounded-2xl p-8 mb-8 relative overflow-hidden`}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-gray-900 dark:text-white">
                  {getLevelIcon(skillStats.currentLevel.level)}
                </div>
                <div>
                  <p className="text-gray-900 dark:text-white/80 text-sm">Current Level</p>
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                    Level {skillStats.currentLevel.level} - {skillStats.currentLevel.name}
                  </h2>
                </div>
              </div>
              <div className="text-right">
                <p className="text-gray-900 dark:text-white/80 text-sm">Completed Services</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{skillStats.completedServices}</p>
              </div>
            </div>

            {/* Progress Bar */}
            {skillStats.nextLevel && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-900 dark:text-white text-sm">
                    Progress to Level {skillStats.nextLevel.level}
                  </span>
                  <span className="text-gray-900 dark:text-white text-sm font-bold">{skillStats.progress}%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${skillStats.progress}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-white rounded-full"
                  />
                </div>
                <p className="text-gray-900 dark:text-white/80 text-sm mt-2">
                  {skillStats.servicesUntilNextLevel} more services to reach {skillStats.nextLevel.name}
                </p>
              </div>
            )}

            {!skillStats.nextLevel && (
              <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                <Crown className="w-5 h-5" />
                <span className="font-medium">Maximum level reached! You are a Master!</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#FF6A3D]/10 rounded-lg flex items-center justify-center">
                <Star className="w-5 h-5 text-[#FF6A3D]" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Average Rating</p>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{skillStats.averageRating.toFixed(1)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Achievements Unlocked</p>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {achievements.filter((a) => a.unlocked).length}/{achievements.length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 cursor-pointer hover:border-[#FF6A3D]/30 transition-colors"
            onClick={() => setShowLeaderboardModal(true)}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-purple-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Monthly Rank</p>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {currentRank ? `#${currentRank}` : 'Unranked'}
            </p>
            <p className="text-xs text-gray-500 mt-1">Click to view leaderboard</p>
          </motion.div>
        </div>

        {/* Skill Tree */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-8 mb-8"
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Skill Tree</h3>
          <div className="flex items-center justify-between relative">
            {/* Connection Lines */}
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-[#2A2D3A] -translate-y-1/2" />

            {[1, 2, 3, 4, 5].map((level) => {
              const isUnlocked = skillStats.currentLevel.level >= level;
              const isCurrent = skillStats.currentLevel.level === level;

              return (
                <motion.div
                  key={level}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6 + level * 0.1 }}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div
                    className={`w-20 h-20 rounded-full flex items-center justify-center mb-3 transition-all ${
                      isUnlocked
                        ? `bg-gradient-to-br ${getLevelColor(level)} text-white shadow-lg`
                        : 'bg-gray-100 dark:bg-[#1E2029] text-gray-600 border-2 border-gray-200 dark:border-[#2A2D3A]'
                    } ${isCurrent ? 'ring-4 ring-[#FF6A3D] ring-offset-4 bg-white dark:bg-[#151821] ring-offset-white dark:ring-offset-[#151821]' : ''}`}
                  >
                    {isUnlocked ? getLevelIcon(level) : <Lock className="w-8 h-8" />}
                  </div>
                  <p
                    className={`text-sm font-medium ${
                      isUnlocked ? 'text-gray-900 dark:text-white' : 'text-gray-500'
                    }`}
                  >
                    Level {level}
                  </p>
                  <p className={`text-xs ${isUnlocked ? 'text-gray-500 dark:text-gray-400' : 'text-gray-400'}`}>
                    {level === 1 && 'Novice'}
                    {level === 2 && 'Apprentice'}
                    {level === 3 && 'Professional'}
                    {level === 4 && 'Expert'}
                    {level === 5 && 'Master'}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-8"
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Achievements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                onClick={() => setSelectedAchievement(achievement)}
                className={`p-6 rounded-xl cursor-pointer transition-all ${
                  achievement.unlocked
                    ? 'bg-gradient-to-br from-[#FF6A3D]/10 to-[#FF8A5D]/10 border-2 border-[#FF6A3D]/30 hover:border-[#FF6A3D]'
                    : 'bg-gray-100 dark:bg-[#1E2029] border-2 border-gray-200 dark:border-[#2A2D3A] hover:border-[#3A3D4A] opacity-60'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-gray-900 dark:text-white font-bold">{achievement.name}</h4>
                      {achievement.unlocked && (
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      )}
                      {!achievement.unlocked && <Lock className="w-4 h-4 text-gray-600" />}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{achievement.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Leaderboard Modal */}
        <AnimatePresence>
          {showLeaderboardModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              onClick={() => setShowLeaderboardModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-gray-900 dark:text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Monthly Leaderboard</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Top providers this month</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowLeaderboardModal(false)}
                    className="p-2 hover:bg-gray-100 dark:bg-[#1E2029] rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  </button>
                </div>

                <div className="space-y-3">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.providerId}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        entry.rank <= 3
                          ? 'bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20'
                          : 'bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          entry.rank === 1
                            ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-white'
                            : entry.rank === 2
                            ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white'
                            : entry.rank === 3
                            ? 'bg-gradient-to-br from-orange-400 to-orange-500 text-white'
                            : 'bg-[#2A2D3A] text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {entry.rank}
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900 dark:text-white font-medium">{entry.providerName}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                          <span>{entry.completedServices} services</span>
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-400" />
                            {entry.averageRating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Score</p>
                        <p className="text-xl font-bold text-[#FF6A3D]">{entry.score}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {currentRank && (
                  <div className="mt-6 p-4 bg-[#FF6A3D]/10 border border-[#FF6A3D]/30 rounded-xl">
                    <p className="text-center text-gray-900 dark:text-white">
                      Your current rank: <span className="font-bold text-[#FF6A3D]">#{currentRank}</span>
                    </p>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Achievement Detail Modal */}
        <AnimatePresence>
          {selectedAchievement && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              onClick={() => setSelectedAchievement(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-8 max-w-md w-full"
              >
                <div className="text-center">
                  <div className="text-6xl mb-4">{selectedAchievement.icon}</div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{selectedAchievement.name}</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">{selectedAchievement.description}</p>
                  {selectedAchievement.unlocked ? (
                    <div className="flex items-center justify-center gap-2 text-green-400">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-medium">Unlocked!</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 text-gray-500">
                      <Lock className="w-5 h-5" />
                      <span className="font-medium">Locked</span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setSelectedAchievement(null)}
                  className="w-full mt-6 px-4 py-3 bg-[#FF6A3D] text-white rounded-lg hover:bg-[#FF7A4D] transition-colors font-medium"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SkillProgressionPage;
