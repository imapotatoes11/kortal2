import { useEffect, useRef, useState } from 'react';

interface SwipeHandlers {
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    onSwipeUp?: () => void;
    onSwipeDown?: () => void;
}

interface SwipeOptions {
    threshold?: number;
}

export function useSwipe(handlers: SwipeHandlers, options: SwipeOptions = {}) {
    const { threshold = 50 } = options;
    const [touchStart, setTouchStart] = useState({ x: 0, y: 0 });
    const [touchEnd, setTouchEnd] = useState({ x: 0, y: 0 });
    const ref = useRef<HTMLDivElement>(null);

    const triggerHaptic = () => {
        if ('vibrate' in navigator) {
            navigator.vibrate(10);
        }
    };

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const handleTouchStart = (e: TouchEvent) => {
            setTouchStart({
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
            });
        };

        const handleTouchMove = (e: TouchEvent) => {
            setTouchEnd({
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
            });
        };

        const handleTouchEnd = () => {
            const deltaX = touchStart.x - touchEnd.x;
            const deltaY = touchStart.y - touchEnd.y;

            // Determine if swipe is more horizontal or vertical
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Horizontal swipe
                if (Math.abs(deltaX) > threshold) {
                    if (deltaX > 0) {
                        handlers.onSwipeLeft?.();
                        triggerHaptic();
                    } else {
                        handlers.onSwipeRight?.();
                        triggerHaptic();
                    }
                }
            } else {
                // Vertical swipe
                if (Math.abs(deltaY) > threshold) {
                    if (deltaY > 0) {
                        handlers.onSwipeUp?.();
                        triggerHaptic();
                    } else {
                        handlers.onSwipeDown?.();
                        triggerHaptic();
                    }
                }
            }
        };

        element.addEventListener('touchstart', handleTouchStart);
        element.addEventListener('touchmove', handleTouchMove);
        element.addEventListener('touchend', handleTouchEnd);

        return () => {
            element.removeEventListener('touchstart', handleTouchStart);
            element.removeEventListener('touchmove', handleTouchMove);
            element.removeEventListener('touchend', handleTouchEnd);
        };
    }, [touchStart, touchEnd, threshold, handlers]);

    return ref;
}
