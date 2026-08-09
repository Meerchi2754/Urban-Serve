import Button from '../ui/Button';

interface WidgetErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

const WidgetErrorState = ({ 
  message = 'Failed to load data', 
  onRetry 
}: WidgetErrorStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <svg 
        className="w-12 h-12 text-red-500 mb-4" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <p className="text-gray-500 dark:text-[#A1A1AA] text-sm mb-4">{message}</p>
      <div className="flex gap-3">
        {onRetry && (
          <Button size="sm" variant="primary" onClick={onRetry}>
            Retry
          </Button>
        )}
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => window.open('mailto:support@urbanrozgar.com?subject=Dashboard Error', '_blank')}
        >
          Report Issue
        </Button>
      </div>
    </div>
  );
};

export default WidgetErrorState;
