import { useNavigate } from 'react-router-dom';
import BaseWidget from '../dashboard/BaseWidget';

interface Booking {
  id: number;
  consumerName?: string;
  serviceName: string;
  date: string;
  time: string;
}

interface ScheduleWidgetProps {
  bookings: Booking[];
  isLoading?: boolean;
}

const ScheduleWidget = ({ bookings, isLoading = false }: ScheduleWidgetProps) => {
  const navigate = useNavigate();

  const isEmpty = !isLoading && bookings.length === 0;

  return (
    <BaseWidget
      title="Upcoming Schedule"
      action={{
        label: 'View All',
        onClick: () => navigate('/provider/bookings'),
      }}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No upcoming bookings"
    >
      <div className="space-y-3">
        {bookings.slice(0, 5).map((booking) => (
          <div
            key={booking.id}
            className="flex items-center justify-between p-3 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors cursor-pointer"
            onClick={() => navigate(`/provider/bookings/${booking.id}`)}
          >
            <div className="flex-1">
              <h4 className="text-gray-900 dark:text-white font-medium text-sm mb-1">{booking.serviceName}</h4>
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">
                Customer: {booking.consumerName || 'N/A'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-900 dark:text-white font-medium">{booking.date}</p>
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.time}</p>
            </div>
          </div>
        ))}
      </div>
    </BaseWidget>
  );
};

export default ScheduleWidget;
