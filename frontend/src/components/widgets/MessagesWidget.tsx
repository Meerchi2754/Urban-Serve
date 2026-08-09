import { useNavigate } from 'react-router-dom';
import BaseWidget from '../dashboard/BaseWidget';

interface Message {
  id: number;
  sender: string;
  subject: string;
  preview: string;
  timestamp: string;
  isUnread: boolean;
}

interface MessagesWidgetProps {
  messages: Message[];
  isLoading?: boolean;
}

const MessagesWidget = ({ messages, isLoading = false }: MessagesWidgetProps) => {
  const navigate = useNavigate();

  const isEmpty = !isLoading && messages.length === 0;

  return (
    <BaseWidget
      title="Recent Messages"
      action={{
        label: 'View All',
        onClick: () => navigate('/subadmin/messages'),
      }}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No messages"
    >
      <div className="space-y-3">
        {messages.slice(0, 5).map((message) => (
          <div
            key={message.id}
            className="flex items-start gap-3 p-3 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors cursor-pointer"
            onClick={() => navigate(`/subadmin-messages/${message.id}`)}
          >
            {message.isUnread && (
              <div className="w-2 h-2 bg-[#FF6A3D] rounded-full mt-2 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-gray-900 dark:text-white font-medium text-sm truncate">{message.sender}</h4>
                <span className="text-xs text-gray-500 dark:text-[#A1A1AA] flex-shrink-0 ml-2">{message.timestamp}</span>
              </div>
              <p className="text-sm text-gray-900 dark:text-white mb-1 truncate">{message.subject}</p>
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA] truncate">{message.preview}</p>
            </div>
          </div>
        ))}
      </div>
    </BaseWidget>
  );
};

export default MessagesWidget;
