import type { ReactNode } from 'react';
import LoadingState from '../dashboard/LoadingState.js';

interface ChartContainerProps {
  children: ReactNode;
  isLoading?: boolean;
  height?: number;
}

const ChartContainer = ({ children, isLoading = false, height = 300 }: ChartContainerProps) => {
  return (
    <div
      className="w-full bg-[#0F1014] rounded-lg p-4"
      style={{ height: `${height}px` }}
    >
      {isLoading ? (
        <div className="h-full flex items-center justify-center">
          <LoadingState />
        </div>
      ) : (
        children
      )}
    </div>
  );
};

export default ChartContainer;
