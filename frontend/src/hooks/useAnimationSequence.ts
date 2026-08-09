import { useState, useEffect } from 'react';

interface UseAnimationSequenceOptions {
  itemCount: number;
  delayBetweenItems: number; // in milliseconds
  enabled?: boolean;
}

export const useAnimationSequence = ({
  itemCount,
  delayBetweenItems,
  enabled = true,
}: UseAnimationSequenceOptions) => {
  const [visibleItems, setVisibleItems] = useState<number>(enabled ? 0 : itemCount);

  useEffect(() => {
    if (!enabled) {
      setVisibleItems(itemCount);
      return;
    }

    setVisibleItems(0);

    if (itemCount === 0) return;

    const timeouts: ReturnType<typeof setTimeout>[] = [];

    // Stagger the appearance of items
    for (let i = 0; i < itemCount; i++) {
      const timeout = setTimeout(() => {
        setVisibleItems((prev) => prev + 1);
      }, i * delayBetweenItems);
      timeouts.push(timeout);
    }

    // Cleanup timeouts on unmount
    return () => {
      timeouts.forEach((timeout) => clearTimeout(timeout));
    };
  }, [itemCount, delayBetweenItems, enabled]);

  const isItemVisible = (index: number): boolean => {
    return index < visibleItems;
  };

  const getItemDelay = (index: number): number => {
    return index * delayBetweenItems;
  };

  return {
    visibleItems,
    isItemVisible,
    getItemDelay,
  };
};

export default useAnimationSequence;
