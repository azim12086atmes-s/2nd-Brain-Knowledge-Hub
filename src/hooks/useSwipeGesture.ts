/**
 * useSwipeGesture Hook
 * Detects swipe gestures on touch devices
 */

'use client';

import { useCallback, useRef, useState } from 'react';

export interface SwipeGestureHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number; // Minimum distance for swipe (default: 50px)
}

export interface SwipeGestureState {
  isSwiping: boolean;
  direction: 'left' | 'right' | 'up' | 'down' | null;
  distance: number;
}

export function useSwipeGesture(handlers: SwipeGestureHandlers) {
  const { 
    onSwipeLeft, 
    onSwipeRight, 
    onSwipeUp, 
    onSwipeDown,
    threshold = 50 
  } = handlers;

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [state, setState] = useState<SwipeGestureState>({
    isSwiping: false,
    direction: null,
    distance: 0,
  });

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    setState({ isSwiping: false, direction: null, distance: 0 });
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const distanceX = Math.abs(deltaX);
    const distanceY = Math.abs(deltaY);

    // Determine direction based on larger axis
    if (distanceX > threshold || distanceY > threshold) {
      let direction: 'left' | 'right' | 'up' | 'down' | null = null;
      
      if (distanceX > distanceY) {
        direction = deltaX > 0 ? 'right' : 'left';
      } else {
        direction = deltaY > 0 ? 'down' : 'up';
      }

      setState({
        isSwiping: true,
        direction,
        distance: Math.max(distanceX, distanceY),
      });
    }
  }, [threshold]);

  const handleTouchEnd = useCallback(() => {
    if (state.isSwiping && state.direction) {
      switch (state.direction) {
        case 'left':
          onSwipeLeft?.();
          break;
        case 'right':
          onSwipeRight?.();
          break;
        case 'up':
          onSwipeUp?.();
          break;
        case 'down':
          onSwipeDown?.();
          break;
      }
    }

    touchStartRef.current = null;
    setState({ isSwiping: false, direction: null, distance: 0 });
  }, [state, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown]);

  return {
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
    state,
  };
}

/**
 * useLongPress Hook
 * Detects long press gestures on touch devices
 */
export interface LongPressHandlers {
  onLongPress: () => void;
  onPress?: () => void;
  delay?: number; // Delay in ms (default: 500ms)
}

export function useLongPress(handlers: LongPressHandlers) {
  const { onLongPress, onPress, delay = 500 } = handlers;

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressRef = useRef(false);

  const handleTouchStart = useCallback(() => {
    isLongPressRef.current = false;
    timeoutRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      onLongPress();
    }, delay);
  }, [onLongPress, delay]);

  const handleTouchEnd = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (!isLongPressRef.current && onPress) {
      onPress();
    }
  }, [onPress]);

  const handleTouchMove = useCallback(() => {
    // Cancel long press if finger moves
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  return {
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchEnd: handleTouchEnd,
      onTouchMove: handleTouchMove,
    },
  };
}

/**
 * usePullToRefresh Hook
 * Detects pull-to-refresh gesture
 */
export interface PullToRefreshHandlers {
  onRefresh: () => Promise<void>;
  threshold?: number; // Distance to trigger refresh (default: 80px)
}

export function usePullToRefresh(handlers: PullToRefreshHandlers) {
  const { onRefresh, threshold = 80 } = handlers;

  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    // Only start if scrolled to top
    if (window.scrollY === 0) {
      startYRef.current = e.touches[0].clientY;
      setIsPulling(true);
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling || isRefreshing) return;

    const currentY = e.touches[0].clientY;
    const distance = currentY - startYRef.current;

    if (distance > 0) {
      setPullDistance(Math.min(distance, threshold * 1.5));
    }
  }, [isPulling, isRefreshing, threshold]);

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling) return;

    if (pullDistance >= threshold && !isRefreshing) {
      setIsRefreshing(true);
      await onRefresh();
      setIsRefreshing(false);
    }

    setIsPulling(false);
    setPullDistance(0);
  }, [isPulling, pullDistance, threshold, isRefreshing, onRefresh]);

  return {
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
    state: {
      isPulling,
      pullDistance,
      isRefreshing,
      pullProgress: Math.min(pullDistance / threshold, 1),
    },
  };
}

export default useSwipeGesture;
