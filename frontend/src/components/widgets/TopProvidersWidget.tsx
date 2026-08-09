import { useNavigate } from 'react-router-dom';
import BaseWidget from '../dashboard/BaseWidget';

interface TopProvider {
  id: number;
  name: string;
  photo?: string;
  earnings: number;
  rating: number;
  skillLevel: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
}

interface TopProvidersWidgetProps {
  providers: TopProvider[];
  isLoading?: boolean;
}

const TopProvidersWidget = ({ providers, isLoading = false }: TopProvidersWidgetProps) => {
  const navigate = useNavigate();

  const isEmpty = !isLoading && providers.length === 0;

  const getSkillLevelColor = (level: TopProvider['skillLevel']) => {
    switch (level) {
      case 'BRONZE':
        return 'border-orange-600';
      case 'SILVER':
        return 'border-gray-400';
      case 'GOLD':
        return 'border-yellow-500';
      case 'PLATINUM':
        return 'border-cyan-400';
      case 'DIAMOND':
        return 'border-purple-500';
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
      title="Top Providers"
      action={{
        label: 'View All',
        onClick: () => navigate('/admin/providers'),
      }}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No providers data available"
    >
      <div className="space-y-3">
        {providers.slice(0, 5).map((provider, index) => {
          const rank = index + 1;

          return (
            <div
              key={provider.id}
              className="flex items-center gap-3 p-3 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0 ${getRankBadgeColor(rank)}`}
              >
                {rank}
              </div>
              <div className={`w-10 h-10 rounded-full border-2 ${getSkillLevelColor(provider.skillLevel)} overflow-hidden flex-shrink-0`}>
                {provider.photo ? (
                  <img src={provider.photo} alt={provider.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#2A2D3A] flex items-center justify-center text-gray-500 dark:text-[#A1A1AA] text-sm font-medium">
                    {provider.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-gray-900 dark:text-white font-medium text-sm truncate">{provider.name}</h4>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-[#A1A1AA] mt-1">
                  <div className="flex items-center gap-1">
                    <svg className="w-3 h-3 text-[#FFA500]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>{provider.rating.toFixed(1)}</span>
                  </div>
                  <span>•</span>
                  <span className="text-gray-500 dark:text-[#A1A1AA] uppercase text-[10px] tracking-wide">{provider.skillLevel}</span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-[#2EE6A6] font-semibold text-sm">₹{provider.earnings.toLocaleString()}</div>
                <div className="text-gray-500 dark:text-[#A1A1AA] text-xs">earnings</div>
              </div>
            </div>
          );
        })}
      </div>
    </BaseWidget>
  );
};

export default TopProvidersWidget;
