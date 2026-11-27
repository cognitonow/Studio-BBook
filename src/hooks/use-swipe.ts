
import { useState, useCallback } from 'react';

interface UseSwipeProps {
  onSwipe: (direction: 'left' | 'right') => void;
  threshold?: number;
}

export function useSwipe({ onSwipe, threshold = 50 }: UseSwipeProps) {
  const [startX, setStartX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [translateX, setTranslateX] = useState(0);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    setStartX(e.touches[0].clientX);
    setIsSwiping(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!isSwiping) return;
    const currentX = e.touches[0].clientX;
    const diffX = currentX - startX;
    setTranslateX(diffX);
  }, [isSwiping, startX]);

  const handleTouchEnd = useCallback(() => {
    if (!isSwiping) return;

    if (translateX > threshold) {
      onSwipe('right');
    } else if (translateX < -threshold) {
      onSwipe('left');
    }

    setIsSwiping(false);
    setTranslateX(0);
  }, [isSwiping, translateX, threshold, onSwipe]);

  return {
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
    isSwiping,
    translateX,
  };
}
