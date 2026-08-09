import { useNavigate } from 'react-router-dom';
import BaseWidget from '../dashboard/BaseWidget';

interface Alert {
  id: number;
  type: 'DISPUTE' | 'FRAUD' | 'SYSTEM' | 'PAYMENT';
  message: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

interface AlertsWidgetProps {
  alerts: Alert[];
  isLoading?: boolean;
}

const AlertsWidget = ({ alerts, isLoading = false }: AlertsWidgetProps) => {
  const navigate = useNavigate();

  const isEmpty = !isLoading && alerts.length === 0;

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'DISPUTE':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        );
      case 'FRAUD':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        );
      case 'SYSTEM':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case 'PAYMENT':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
            />
          </svg>
        );
    }
  };

  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'high':
        return 'text-red-500 bg-red-500/10';
      case 'medium':
        return 'text-[#FFA500] bg-[#FFA500]/10';
      case 'low':
        return 'text-[#3B82F6] bg-[#3B82F6]/10';
    }
  };

  return (
    <BaseWidget
      title="System Alerts"
      action={{
        label: 'View All',
        onClick: () => navigate('/admin-alerts'),
      }}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No recent alerts"
    >
      <div className="space-y-3">
        {alerts.slice(0, 5).map((alert) => (
          <div
            key={alert.id}
            className="flex items-start gap-3 p-3 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors cursor-pointer"
            onClick={() => navigate(`/admin-alerts/${alert.id}`)}
          >
            <div className={`p-2 rounded-lg ${getSeverityColor(alert.severity)}`}>
              {getAlertIcon(alert.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide">{alert.type}</span>
                <span className="text-xs text-gray-500 dark:text-[#A1A1AA]">{alert.timestamp}</span>
              </div>
              <p className="text-sm text-gray-900 dark:text-white">{alert.message}</p>
            </div>
          </div>
        ))}
      </div>
    </BaseWidget>
  );
};

export default AlertsWidget;
