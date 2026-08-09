import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard';
import PendingServicesWidget from '../components/widgets/PendingServicesWidget';
import MessagesWidget from '../components/widgets/MessagesWidget';
import useDashboardData from '../hooks/useDashboardData';
import useAutoRefresh from '../hooks/useAutoRefresh';
import useAnimationSequence from '../hooks/useAnimationSequence';

export default function SubAdminDashboard() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useDashboardData('SUB_ADMIN');
  const { isItemVisible } = useAnimationSequence({
    itemCount: 4,
    delayBetweenItems: 100,
    enabled: !isLoading,
  });

  // Type guard to ensure data is SubAdminDashboardData
  const subAdminData = data as any;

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
            label="Pending Services"
            value={subAdminData?.stats?.pendingServices || 0}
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
                  d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                />
              </svg>
            }
            label="Flagged Services"
            value={subAdminData?.stats?.flaggedServices || 0}
            accentColor="#FFA500"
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
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            }
            label="New Messages"
            value={subAdminData?.stats?.newMessages || 0}
            accentColor="#3B82F6"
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
            label="Approved Today"
            value={subAdminData?.stats?.approvedToday || 0}
            accentColor="#2EE6A6"
            isLoading={isLoading}
            delay={isItemVisible(3) ? 0.3 : 0.4}
          />
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pending Services - 2 columns */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Pending Services</h2>
              <button
                onClick={() => navigate('/subadmin/services')}
                className="text-sm text-[#FF6A3D] hover:text-[#FF7A4D] transition-colors"
              >
                View All →
              </button>
            </div>
            <PendingServicesWidget
              services={subAdminData?.pendingServices || []}
              isLoading={isLoading}
            />
          </div>

          {/* Messages - 1 column */}
          <div>
            <MessagesWidget
              messages={subAdminData?.recentMessages || []}
              isLoading={isLoading}
            />
          </div>
        </div>
      </motion.div>
  );
}
