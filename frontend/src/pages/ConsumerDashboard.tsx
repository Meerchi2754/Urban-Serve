import { motion } from 'framer-motion';
import StatCard from '../components/dashboard/StatCard';
import UpcomingBookingsWidget from '../components/widgets/UpcomingBookingsWidget';
import RecentBookingsWidget from '../components/widgets/RecentBookingsWidget';
import LoyaltyPointsCard from '../components/widgets/LoyaltyPointsCard';
import useDashboardData from '../hooks/useDashboardData';
import useAutoRefresh from '../hooks/useAutoRefresh';
import useAnimationSequence from '../hooks/useAnimationSequence';

export default function ConsumerDashboard() {
  const { data, isLoading, refetch } = useDashboardData('CONSUMER');
  const { isItemVisible } = useAnimationSequence({
    itemCount: 3,
    delayBetweenItems: 100,
    enabled: !isLoading,
  });

  // Type guard to ensure data is ConsumerDashboardData
  const consumerData = data as any;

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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            }
            label="Upcoming Bookings"
            value={consumerData?.stats?.upcomingBookings || 0}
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            }
            label="Total Bookings"
            value={consumerData?.stats?.totalBookings || 0}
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
            label="Loyalty Points"
            value={consumerData?.stats?.loyaltyPoints || 0}
            accentColor="#FFA500"
            isLoading={isLoading}
            delay={isItemVisible(2) ? 0.2 : 0.3}
          />
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Bookings - 2 columns */}
          <div className="lg:col-span-2">
            <UpcomingBookingsWidget
              bookings={consumerData?.upcomingBookings || []}
              isLoading={isLoading}
            />
          </div>

          {/* Loyalty Points Card - 1 column */}
          <div>
            <LoyaltyPointsCard
              totalPoints={consumerData?.loyaltyData?.totalPoints || 0}
              pointsExpiringSoon={consumerData?.loyaltyData?.pointsExpiringSoon}
              recentActivity={consumerData?.loyaltyData?.recentActivity || []}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Recent Bookings - Full Width */}
        <div>
          <RecentBookingsWidget
            bookings={consumerData?.recentBookings || []}
            isLoading={isLoading}
          />
        </div>
      </motion.div>
  );
}
