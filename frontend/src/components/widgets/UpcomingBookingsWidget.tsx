import { useNavigate } from 'react-router-dom';
import BaseWidget from '../dashboard/BaseWidget';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface Booking {
  id: number;
  serviceName: string;
  providerName?: string;
  date: string;
  time: string;
  status: string;
}

interface UpcomingBookingsWidgetProps {
  bookings: Booking[];
  isLoading?: boolean;
}

const UpcomingBookingsWidget = ({ bookings, isLoading = false }: UpcomingBookingsWidgetProps) => {
  const navigate = useNavigate();

  const isEmpty = !isLoading && bookings.length === 0;

  return (
    <BaseWidget
      title="Upcoming Bookings"
      action={{
        label: 'View All',
        onClick: () => navigate('/consumer/bookings'),
      }}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No upcoming bookings"
      emptyAction={{
        label: 'Browse Services',
        onClick: () => navigate('/consumer/services'),
      }}
    >
      <div className="space-y-4">
        {bookings.slice(0, 3).map((booking) => (
          <div
            key={booking.id}
            className="flex items-center justify-between p-4 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
          >
            <div className="flex-1">
              <h4 className="text-gray-900 dark:text-white font-medium mb-1">{booking.serviceName}</h4>
              <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-2">
                Provider: {booking.providerName || 'N/A'}
              </p>
              <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-[#A1A1AA]">
                <span>{booking.date}</span>
                <span>•</span>
                <span>{booking.time}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge status={booking.status as any} size="sm" />
              <Button
                size="sm"
                variant="ghost"
                onClick={() => navigate(`/consumer/bookings/${booking.id}`)}
              >
                View Details
              </Button>
            </div>
          </div>
        ))}
      </div>
    </BaseWidget>
  );
};

export default UpcomingBookingsWidget;
