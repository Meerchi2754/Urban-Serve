import { motion } from 'framer-motion';
import StatCard from '../components/dashboard/StatCard';
import PendingRequestsWidget from '../components/widgets/PendingRequestsWidget';
import ScheduleWidget from '../components/widgets/ScheduleWidget';
import RecentEarningsWidget from '../components/widgets/RecentEarningsWidget';
import SkillLevelCard from '../components/widgets/SkillLevelCard';
import useDashboardData from '../hooks/useDashboardData';
import useAutoRefresh from '../hooks/useAutoRefresh';
import useAnimationSequence from '../hooks/useAnimationSequence';

export default function ProviderDashboard() {
  const { data, isLoading, refetch } = useDashboardData('PROVIDER');
  const { isItemVisible } = useAnimationSequence({
    itemCount: 4,
    delayBetweenItems: 100,
    enabled: !isLoading,
  });

  // Type guard to ensure data is ProviderDashboardData
  const providerData = data as any;

  // Auto-refresh every 60 seconds
  useAutoRefresh({
    interval: 60000,
    enabled: true,
    onRefresh: refetch,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
            label="Pending Requests"
            value={providerData?.stats?.pendingRequests || 0}
            accentColor="#FF6A3D"
            isLoading={isLoading}
            delay={isItemVisible(0) ? 0 : 0.1}
          />
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
            label="Monthly Earnings"
            value={`₹${(providerData?.stats?.monthlyEarnings || 0).toLocaleString()}`}
            accentColor="#2EE6A6"
            isLoading={isLoading}
            delay={isItemVisible(1) ? 0.1 : 0.2}
          />
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            }
            label="Average Rating"
            value={(providerData?.stats?.averageRating || 0).toFixed(1)}
            accentColor="#FFA500"
            isLoading={isLoading}
            delay={isItemVisible(2) ? 0.2 : 0.3}
          />
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            }
            label="Total Services"
            value={providerData?.stats?.totalServices || 0}
            accentColor="#3B82F6"
            isLoading={isLoading}
            delay={isItemVisible(3) ? 0.3 : 0.4}
          />
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pending Requests - 2 columns */}
          <div className="lg:col-span-2">
            <PendingRequestsWidget
              requests={providerData?.pendingRequests || []}
              isLoading={isLoading}
            />
          </div>

          {/* Skill Level Card - 1 column */}
          <div>
            <SkillLevelCard
              skillLevel={providerData?.skillLevel || {
                currentLevel: 'BRONZE',
                pointsEarned: 0,
                pointsToNextLevel: 100,
                nextLevel: 'SILVER',
              }}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Schedule and Earnings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ScheduleWidget
            bookings={providerData?.upcomingSchedule || []}
            isLoading={isLoading}
          />
          <RecentEarningsWidget
            earnings={providerData?.recentEarnings || []}
            isLoading={isLoading}
          />
        </div>
      </motion.div>
  );
}
