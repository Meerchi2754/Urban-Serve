import { useEffect, useRef, useState } from 'react';

/**
 * Returns true once the ref element enters the viewport.
 * Stays true after first trigger (one-shot scroll reveal).
 */
export function useInView(
  ref: React.RefObject<HTMLElement | null>,
  threshold = 0.15,
): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return visible;
}
