import { useNavigate } from 'react-router-dom';
import BaseWidget from '../dashboard/BaseWidget';

interface TopService {
  id: number;
  title: string;
  bookingsCount: number;
  revenue: number;
  trend: 'up' | 'down' | 'stable';
}

interface TopServicesWidgetProps {
  services: TopService[];
  isLoading?: boolean;
}

const TopServicesWidget = ({ services, isLoading = false }: TopServicesWidgetProps) => {
  const navigate = useNavigate();

  const isEmpty = !isLoading && services.length === 0;

  const maxBookings = Math.max(...services.map((s) => s.bookingsCount), 1);

  const getTrendIcon = (trend: TopService['trend']) => {
    switch (trend) {
      case 'up':
        return (
          <svg className="w-4 h-4 text-[#2EE6A6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        );
      case 'down':
        return (
          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        );
      case 'stable':
        return (
          <svg className="w-4 h-4 text-gray-500 dark:text-[#A1A1AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
          </svg>
        );
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black';
      case 2:
        return 'bg-gradient-to-br from-gray-300 to-gray-500 text-black';
      case 3:
        return 'bg-gradient-to-br from-orange-400 to-orange-600 text-white';
      default:
        return 'bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA]';
    }
  };

  return (
    <BaseWidget
      title="Top Services"
      action={{
        label: 'View All',
        onClick: () => navigate('/admin/services'),
      }}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No services data available"
    >
      <div className="space-y-4">
        {services.slice(0, 5).map((service, index) => {
          const rank = index + 1;
          const barWidth = (service.bookingsCount / maxBookings) * 100;

          return (
            <div
              key={service.id}
              className="p-3 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${getRankBadgeColor(rank)}`}
                >
                  {rank}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-gray-900 dark:text-white font-medium text-sm truncate">{service.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-[#A1A1AA] mt-1">
                    <span>{service.bookingsCount} bookings</span>
                    <span>•</span>
                    <span className="text-[#2EE6A6]">₹{service.revenue.toLocaleString()}</span>
                  </div>
                </div>
                {getTrendIcon(service.trend)}
              </div>
              {/* Bar chart visualization */}
              <div className="h-2 bg-[#0F1014] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FF6A3D] to-[#2EE6A6] rounded-full transition-all duration-500"
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </BaseWidget>
  );
};

export default TopServicesWidget;
