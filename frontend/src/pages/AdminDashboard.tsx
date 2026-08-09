import { motion } from 'framer-motion';
import StatCard from '../components/dashboard/StatCard';
import RevenueLineChart from '../components/charts/RevenueLineChart';
import BookingsBarChart from '../components/charts/BookingsBarChart';
import AlertsWidget from '../components/widgets/AlertsWidget';
import TopServicesWidget from '../components/widgets/TopServicesWidget';
import TopProvidersWidget from '../components/widgets/TopProvidersWidget';
import useDashboardData from '../hooks/useDashboardData';
import useAutoRefresh from '../hooks/useAutoRefresh';
import useAnimationSequence from '../hooks/useAnimationSequence';

export default function AdminDashboard() {
  const { data, isLoading, error, refetch } = useDashboardData('ADMIN');
  const { isItemVisible } = useAnimationSequence({
    itemCount: 6,
    delayBetweenItems: 100,
    enabled: !isLoading,
  });

  // Type guard to ensure data is AdminDashboardData
  const adminData = data as any;

  // Auto-refresh every 60 seconds
  useAutoRefresh({
    interval: 60000,
    enabled: true,
    onRefresh: refetch,
  });

  // Show error state
  if (error && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <svg className="w-16 h-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-gray-500 dark:text-[#A1A1AA] text-center">Failed to load dashboard data</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-[#FF6A3D] text-white rounded-lg hover:bg-[#FF7A4D] transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
        {/* Stats Grid - 6 cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            }
            label="Total Users"
            value={adminData?.stats?.totalUsers || 0}
            accentColor="#3B82F6"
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
                  d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            }
            label="Providers"
            value={adminData?.stats?.totalProviders || 0}
            accentColor="#2EE6A6"
            isLoading={isLoading}
            delay={isItemVisible(1) ? 0.1 : 0.2}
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
            label="Bookings"
            value={adminData?.stats?.totalBookings || 0}
            accentColor="#FF6A3D"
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
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
            label="Net Profit"
            value={`₹${((adminData?.stats?.platformNetRevenue || 0))}K`}
            accentColor="#FFA500"
            isLoading={isLoading}
            delay={isItemVisible(3) ? 0.3 : 0.4}
          />
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            }
            label="Gross Volume (GMV)"
            value={`₹${((adminData?.stats?.gmv || 0) / 1000).toFixed(1)}K`}
            accentColor="#8B5CF6"
            isLoading={isLoading}
            delay={isItemVisible(4) ? 0.4 : 0.5}
          />
          <StatCard
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            }
            label="Open Disputes"
            value={adminData?.stats?.openDisputes || 0}
            accentColor="#EF4444"
            isLoading={isLoading}
            delay={isItemVisible(5) ? 0.5 : 0.6}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RevenueLineChart
            data={adminData?.revenueTrend || []}
            isLoading={isLoading}
          />
          <BookingsBarChart
            data={adminData?.bookingsTrend || []}
            isLoading={isLoading}
          />
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <AlertsWidget
            alerts={adminData?.recentAlerts || []}
            isLoading={isLoading}
          />
          <TopServicesWidget
            services={adminData?.topServices || []}
            isLoading={isLoading}
          />
          <TopProvidersWidget
            providers={adminData?.topProviders || []}
            isLoading={isLoading}
          />
        </div>
      </motion.div>
  );
}
