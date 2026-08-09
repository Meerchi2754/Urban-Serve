import { motion } from 'framer-motion';
import Button from '../ui/Button';
import { useNavigate } from 'react-router-dom';

interface LoyaltyActivity {
  id: number;
  points: number;
  description: string;
  date: string;
}

interface LoyaltyPointsCardProps {
  totalPoints: number;
  pointsExpiringSoon?: number;
  recentActivity: LoyaltyActivity[];
  isLoading?: boolean;
}

const LoyaltyPointsCard = ({
  totalPoints,
  pointsExpiringSoon,
  recentActivity,
  isLoading = false,
}: LoyaltyPointsCardProps) => {

  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-100 dark:bg-[#1E1F26] rounded w-1/2" />
          <div className="h-12 bg-gray-200 dark:bg-gray-100 dark:bg-[#1E1F26] rounded w-3/4" />
          <div className="h-4 bg-gray-200 dark:bg-gray-100 dark:bg-[#1E1F26] rounded w-full" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="bg-gradient-to-br from-[#FF6A3D]/10 to-[#2EE6A6]/10 border border-[#FF6A3D]/30 rounded-xl p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Loyalty Points</h3>
        <svg className="w-6 h-6 text-[#FF6A3D]" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      </div>

      {/* Total Points */}
      <div className="mb-6">
        <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-2">Total Balance</p>
        <p className="text-5xl font-bold text-gray-900 dark:text-white">{totalPoints.toLocaleString()}</p>
      </div>

      {/* Expiring Soon Warning */}
      {pointsExpiringSoon && pointsExpiringSoon > 0 && (
        <div className="mb-4 p-3 bg-[#FFA500]/10 border border-[#FFA500]/30 rounded-lg">
          <p className="text-sm text-[#FFA500]">
            {pointsExpiringSoon} points expiring soon
          </p>
        </div>
      )}

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-3">Recent Activity</p>
          <div className="space-y-2">
            {recentActivity.slice(0, 3).map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-gray-500 dark:text-[#A1A1AA]">{activity.description}</span>
                <span className={activity.points > 0 ? 'text-[#2EE6A6]' : 'text-[#FF6A6A]'}>
                  {activity.points > 0 ? '+' : ''}{activity.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA Button */}
      <Button onClick={() => {navigate(`/consumer/loyalty`)}} variant="primary" className="w-full">
        Redeem Points
      </Button>
    </motion.div>
  );
};

export default LoyaltyPointsCard;
