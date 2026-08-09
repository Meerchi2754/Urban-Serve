import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface SkillLevel {
  level: number;
  name: string;
  minServices: number;
  maxServices: number | null;
}

export interface NextLevel {
  level: number;
  name: string;
  servicesRequired: number;
}

export interface SkillStats {
  completedServices: number;
  averageRating: number;
  currentLevel: SkillLevel;
  nextLevel: NextLevel | null;
  progress: number;
  servicesUntilNextLevel: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  providerId: number;
  providerName: string;
  profilePhoto: string | null;
  completedServices: number;
  averageRating: number;
  score: number;
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  currentProviderRank: number | null;
}

class AchievementService {
  /**
   * Get provider skill stats
   */
  async getSkillStats(): Promise<SkillStats> {
    const response = await api.get('/achievements/skill-stats');
    return response.data.data;
  }

  /**
   * Get provider achievements
   */
  async getAchievements(): Promise<Achievement[]> {
    const response = await api.get('/achievements');
    return response.data.data;
  }

  /**
   * Get monthly leaderboard
   */
  async getLeaderboard(limit: number = 10): Promise<LeaderboardResponse> {
    const response = await api.get('/achievements/leaderboard', {
      params: { limit },
    });
    return response.data.data;
  }
}

export const achievementService = new AchievementService();
