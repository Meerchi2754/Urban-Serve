/**
 * Calculate provider skill level based on completed services
 */
export declare const calculateSkillLevel: (completedServices: number) => {
    level: number;
    name: string;
    minServices: number;
    maxServices: number;
} | undefined;
/**
 * Calculate progress to next level
 */
export declare const calculateProgress: (completedServices: number) => number;
/**
 * Get provider skill stats
 */
export declare const getProviderSkillStats: (providerId: number) => Promise<{
    completedServices: number;
    averageRating: number;
    currentLevel: {
        level: number;
        name: string;
        minServices: number;
        maxServices: number | null;
    };
    nextLevel: {
        level: number;
        name: string;
        servicesRequired: number;
    } | null;
    progress: number;
    servicesUntilNextLevel: number;
}>;
/**
 * Check and return unlocked achievements
 */
export declare const getProviderAchievements: (providerId: number) => Promise<{
    unlocked: boolean;
    unlockedAt: string | null;
    id: string;
    name: string;
    description: string;
    icon: string;
    requirement: number;
}[]>;
/**
 * Get monthly leaderboard
 */
export declare const getMonthlyLeaderboard: (limit?: number) => Promise<{
    rank: number;
    providerId: number;
    providerName: string;
    profilePhoto: null;
    completedServices: number;
    averageRating: number;
    score: number;
}[]>;
//# sourceMappingURL=achievement.services.d.ts.map