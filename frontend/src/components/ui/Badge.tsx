interface BadgeProps {
  status: 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'REJECTED' | 'IN_PROGRESS' | 'CANCELLED' | 'DISPUTED';
  size?: 'sm' | 'md';
}

const Badge = ({ status, size = 'md' }: BadgeProps) => {
  const statusConfig = {
    PENDING: {
      bg: 'bg-[#FFA500]/10',
      text: 'text-[#FFA500]',
      label: 'Pending',
    },
    ACCEPTED: {
      bg: 'bg-[#2EE6A6]/10',
      text: 'text-[#2EE6A6]',
      label: 'Accepted',
    },
    COMPLETED: {
      bg: 'bg-[#2EE6A6]/10',
      text: 'text-[#2EE6A6]',
      label: 'Completed',
    },
    REJECTED: {
      bg: 'bg-[#FF6A6A]/10',
      text: 'text-[#FF6A6A]',
      label: 'Rejected',
    },
    IN_PROGRESS: {
      bg: 'bg-[#3B82F6]/10',
      text: 'text-[#3B82F6]',
      label: 'In Progress',
    },
    CANCELLED: {
      bg: 'bg-[#71717A]/10',
      text: 'text-[#71717A]',
      label: 'Cancelled',
    },
    DISPUTED: {
      bg: 'bg-[#FF6A3D]/10',
      text: 'text-[#FF6A3D]',
      label: 'Disputed',
    },
  };

  const config = statusConfig[status];
  const sizeStyles = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${config.bg} ${config.text} ${sizeStyles}`}
    >
      {config.label}
    </span>
  );
};

export default Badge;
