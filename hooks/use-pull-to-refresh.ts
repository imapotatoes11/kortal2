import { useEffect, useRef, useState } from 'react';

interface PullToRefreshOptions {
    threshold?: number;
    onRefresh: () => Promise<void> | void;
    disabled?: boolean;
}

export function usePullToRefresh({
    threshold = 80,
    onRefresh,
    disabled = false,
}: PullToRefreshOptions) {
    const [isPulling, setIsPulling] = useState(false);
    const [pullDistance, setPullDistance] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const startY = useRef(0);
    const currentY = useRef(0);

    useEffect(() => {
        if (disabled) return;

        const handleTouchStart = (e: TouchEvent) => {
            // Only trigger if at top of page
            if (window.scrollY <= 0) {
                startY.current = e.touches[0].clientY;
                setIsPulling(true);
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (!isPulling) return;

            currentY.current = e.touches[0].clientY;
            const distance = currentY.current - startY.current;

            if (distance > 0) {
                e.preventDefault();
                // Apply diminishing returns for pull distance
                const adjustedDistance = Math.min(
                    distance * 0.5,
                    threshold * 1.5
                );
                setPullDistance(adjustedDistance);
            }
        };

        const handleTouchEnd = async () => {
            if (!isPulling) return;

            setIsPulling(false);

            if (pullDistance >= threshold && !isRefreshing) {
                setIsRefreshing(true);

                // Trigger haptic feedback
                if ('vibrate' in navigator) {
                    navigator.vibrate(20);
                }

                try {
                    await onRefresh();
                } finally {
                    setIsRefreshing(false);
                    setPullDistance(0);
                }
            } else {
                setPullDistance(0);
            }
        };

        document.addEventListener('touchstart', handleTouchStart, {
            passive: false,
        });
        document.addEventListener('touchmove', handleTouchMove, {
            passive: false,
        });
        document.addEventListener('touchend', handleTouchEnd);

        return () => {
            document.removeEventListener('touchstart', handleTouchStart);
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('touchend', handleTouchEnd);
        };
    }, [isPulling, pullDistance, threshold, onRefresh, disabled, isRefreshing]);

    return {
        isPulling,
        pullDistance,
        isRefreshing,
        shouldTrigger: pullDistance >= threshold,
    };
}
