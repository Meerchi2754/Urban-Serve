import { useEffect, useRef } from 'react';

interface UseAutoRefreshOptions {
  interval: number; // in milliseconds
  enabled?: boolean;
  onRefresh: () => void;
}

export const useAutoRefresh = ({ interval, enabled = true, onRefresh }: UseAutoRefreshOptions) => {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Set up interval
    intervalRef.current = setInterval(() => {
      onRefresh();
    }, interval);

    // Cleanup on unmount or when dependencies change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [interval, enabled, onRefresh]);

  // Manual refresh function
  const refresh = () => {
    onRefresh();
  };

  return { refresh };
};

export default useAutoRefresh;
