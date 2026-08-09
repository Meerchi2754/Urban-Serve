import { useNavigate } from 'react-router-dom';
import BaseWidget from '../dashboard/BaseWidget';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface Booking {
  id: number;
  serviceName: string;
  providerName?: string;
  date: string;
  status: string;
  rating?: number;
}

interface RecentBookingsWidgetProps {
  bookings: Booking[];
  isLoading?: boolean;
}

const RecentBookingsWidget = ({ bookings, isLoading = false }: RecentBookingsWidgetProps) => {
  const navigate = useNavigate();

  const isEmpty = !isLoading && bookings.length === 0;

  return (
    <BaseWidget
      title="Recent Bookings"
      action={{
        label: 'View All',
        onClick: () => navigate('/consumer/bookings'),
      }}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No recent bookings"
      emptyAction={{
        label: 'Browse Services',
        onClick: () => navigate('/consumer/services'),
      }}
    >
      <div className="space-y-4">
        {bookings.slice(0, 5).map((booking) => (
          <div
            key={booking.id}
            className="flex items-center justify-between p-4 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
          >
            <div className="flex-1">
              <h4 className="text-gray-900 dark:text-white font-medium mb-1">{booking.serviceName}</h4>
              <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-2">
                Provider: {booking.providerName || 'N/A'}
              </p>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.date}</span>
                {booking.rating && (
                  <>
                    <span className="text-xs text-gray-500 dark:text-[#A1A1AA]">•</span>
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-[#FFA500]" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.rating.toFixed(1)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge status={booking.status as any} size="sm" />
              {booking.status === 'COMPLETED' && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => navigate(`/consumer/services`)}
                >
                  Book Again
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </BaseWidget>
  );
};

export default RecentBookingsWidget;
