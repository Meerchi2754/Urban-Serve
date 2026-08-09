import prisma from '../config/prisma';

// Skill level thresholds
const SKILL_LEVELS = [
  { level: 1, name: 'Novice', minServices: 0, maxServices: 9 },
  { level: 2, name: 'Apprentice', minServices: 10, maxServices: 24 },
  { level: 3, name: 'Professional', minServices: 25, maxServices: 49 },
  { level: 4, name: 'Expert', minServices: 50, maxServices: 99 },
  { level: 5, name: 'Master', minServices: 100, maxServices: Infinity },
];

// Achievement definitions
const ACHIEVEMENTS = [
  {
    id: 'first_service',
    name: 'First Service',
    description: 'Complete your first service',
    icon: '🎯',
    requirement: 1,
  },
  {
    id: 'ten_services',
    name: '10 Services',
    description: 'Complete 10 services',
    icon: '⭐',
    requirement: 10,
  },
  {
    id: 'fifty_services',
    name: '50 Services',
    description: 'Complete 50 services',
    icon: '🏆',
    requirement: 50,
  },
  {
    id: 'five_star_streak',
    name: '5-Star Streak',
    description: 'Get 5 consecutive 5-star ratings',
    icon: '🌟',
    requirement: 5,
  },
  {
    id: 'zero_cancellations',
    name: 'Zero Cancellations',
    description: 'Complete 20 services without cancellation',
    icon: '💎',
    requirement: 20,
  },
];

/**
 * Calculate provider skill level based on completed services
 */
export const calculateSkillLevel = (completedServices: number) => {
  const level = SKILL_LEVELS.find(
    (l) => completedServices >= l.minServices && completedServices <= l.maxServices
  );
  return level ?? SKILL_LEVELS[0];
};

/**
 * Calculate progress to next level
 */
export const calculateProgress = (completedServices: number) => {
  const currentLevel = calculateSkillLevel(completedServices);
  if (!currentLevel) return 0;
  
  const nextLevel = SKILL_LEVELS.find((l) => l.level === currentLevel.level + 1);

  if (!nextLevel) {
    return 100; // Max level reached
  }

  const servicesInCurrentLevel = completedServices - currentLevel.minServices;
  const servicesNeededForNextLevel = nextLevel.minServices - currentLevel.minServices;
  const progress = (servicesInCurrentLevel / servicesNeededForNextLevel) * 100;

  return Math.min(Math.round(progress), 100);
};

/**
 * Get provider skill stats
 */
export const getProviderSkillStats = async (providerId: number) => {
  // Get completed bookings count
  const completedBookings = await prisma.booking.count({
    where: {
      providerId,
      status: 'COMPLETED',
    },
  });

  // Get average rating
  const audits = await prisma.qualityAudit.findMany({
    where: {
      booking: {
        providerId,
      },
    },
    select: {
      overallRating: true,
    },
  });

  const averageRating =
    audits.length > 0
      ? audits.reduce((sum, audit) => sum + audit.overallRating, 0) / audits.length
      : 0;

  // Calculate skill level and progress
  const currentLevel = calculateSkillLevel(completedBookings);
  if (!currentLevel) {
    throw new Error('Failed to calculate skill level');
  }
  
  const progress = calculateProgress(completedBookings);
  const nextLevel = SKILL_LEVELS.find((l) => l.level === currentLevel.level + 1);

  return {
    completedServices: completedBookings,
    averageRating: Math.round(averageRating * 10) / 10,
    currentLevel: {
      level: currentLevel.level,
      name: currentLevel.name,
      minServices: currentLevel.minServices,
      maxServices: currentLevel.maxServices === Infinity ? null : currentLevel.maxServices,
    },
    nextLevel: nextLevel
      ? {
          level: nextLevel.level,
          name: nextLevel.name,
          servicesRequired: nextLevel.minServices,
        }
      : null,
    progress,
    servicesUntilNextLevel: nextLevel ? nextLevel.minServices - completedBookings : 0,
  };
};

/**
 * Check and return unlocked achievements
 */
export const getProviderAchievements = async (providerId: number) => {
  // Get completed bookings
  const completedBookings = await prisma.booking.count({
    where: {
      providerId,
      status: 'COMPLETED',
    },
  });

  // Get recent audits for streak calculation
  const recentAudits = await prisma.qualityAudit.findMany({
    where: {
      booking: {
        providerId,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 5,
    select: {
      overallRating: true,
    },
  });

  // Check for 5-star streak
  const hasFiveStarStreak =
    recentAudits.length >= 5 && recentAudits.every((audit) => audit.overallRating === 5);

  // Get cancelled bookings count
  const cancelledBookings = await prisma.booking.count({
    where: {
      providerId,
      status: {
        in: ['CANCELLED', 'REJECTED'],
      },
    },
  });

  // Check achievements
  const unlockedAchievements = ACHIEVEMENTS.map((achievement) => {
    let unlocked = false;

    switch (achievement.id) {
      case 'first_service':
        unlocked = completedBookings >= 1;
        break;
      case 'ten_services':
        unlocked = completedBookings >= 10;
        break;
      case 'fifty_services':
        unlocked = completedBookings >= 50;
        break;
      case 'five_star_streak':
        unlocked = hasFiveStarStreak;
        break;
      case 'zero_cancellations':
        unlocked = completedBookings >= 20 && cancelledBookings === 0;
        break;
    }

    return {
      ...achievement,
      unlocked,
      unlockedAt: unlocked ? new Date().toISOString() : null,
    };
  });

  return unlockedAchievements;
};

/**
 * Get monthly leaderboard
 */
export const getMonthlyLeaderboard = async (limit: number = 10) => {
  const currentDate = new Date();
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);

  // Get providers with completed bookings this month
  const providers = await prisma.provider.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
      bookings: {
        where: {
          status: 'COMPLETED',
          createdAt: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        include: {
          qualityAudit: {
            select: {
              overallRating: true,
            },
          },
        },
      },
    },
  });

  // Calculate scores and sort
  const leaderboard = providers
    .map((provider) => {
      const completedThisMonth = provider.bookings.length;
      const ratings = provider.bookings
        .filter((b: any) => b.qualityAudit)
        .map((b: any) => b.qualityAudit!.overallRating);
      const averageRating =
        ratings.length > 0 ? ratings.reduce((sum: number, r: number) => sum + r, 0) / ratings.length : 0;

      // Score = completed services * 10 + average rating * 20
      const score = completedThisMonth * 10 + averageRating * 20;

      return {
        providerId: provider.id,
        providerName: provider.user.name,
        profilePhoto: null,
        completedServices: completedThisMonth,
        averageRating: Math.round(averageRating * 10) / 10,
        score: Math.round(score),
      };
    })
    .filter((p) => p.completedServices > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((provider, index) => ({
      ...provider,
      rank: index + 1,
    }));

  return leaderboard;
};
