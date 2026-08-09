import BaseWidget from '../dashboard/BaseWidget';

interface Earning {
  id: number;
  amount: number;
  serviceName: string;
  date: string;
}

interface RecentEarningsWidgetProps {
  earnings: Earning[];
  isLoading?: boolean;
}

const RecentEarningsWidget = ({ earnings, isLoading = false }: RecentEarningsWidgetProps) => {
  const isEmpty = !isLoading && earnings.length === 0;

  const totalEarnings = earnings.reduce((sum, earning) => sum + earning.amount, 0);

  return (
    <BaseWidget
      title="Recent Earnings"
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No earnings yet"
    >
      <div className="space-y-4">
        {/* Total Summary */}
        <div className="p-4 bg-gradient-to-br from-[#2EE6A6]/10 to-[#2EE6A6]/5 border border-[#2EE6A6]/30 rounded-lg">
          <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1">Total Earnings</p>
          <p className="text-3xl font-bold text-[#2EE6A6]">
            ₹{totalEarnings.toLocaleString()}
          </p>
        </div>

        {/* Earnings List */}
        <div className="space-y-2">
          {earnings.slice(0, 5).map((earning) => (
            <div
              key={earning.id}
              className="flex items-center justify-between p-3 bg-gray-100 dark:bg-[#1E1F26] rounded-lg"
            >
              <div className="flex-1">
                <h4 className="text-gray-900 dark:text-white font-medium text-sm mb-1">{earning.serviceName}</h4>
                <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{earning.date}</p>
              </div>
              <p className="text-[#2EE6A6] font-semibold">
                ₹{earning.amount.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </BaseWidget>
  );
};

export default RecentEarningsWidget;
