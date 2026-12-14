import { useEffect, useCallback, useRef } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function useSmoothWheelScroll(isEnabled: boolean) {
  const isAutoScrollingRef = useRef(false);
  const activeFrameRef = useRef<number | null>(null);

  const smoothScrollTo = useCallback((targetY: number, duration = 1050) => {
    if (activeFrameRef.current !== null) {
      cancelAnimationFrame(activeFrameRef.current);
    }

    const startY = window.scrollY || window.pageYOffset;
    const distance = targetY - startY;
    if (Math.abs(distance) < 2) {
      isAutoScrollingRef.current = false;
      return;
    }

    isAutoScrollingRef.current = true;
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);

      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) {
        activeFrameRef.current = requestAnimationFrame(step);
      } else {
        window.scrollTo(0, targetY);
        isAutoScrollingRef.current = false;
        activeFrameRef.current = null;
      }
    };

    step(startTime);
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    const handleWheel = (e: WheelEvent) => {
      const exploreSection = document.getElementById('explore-portfolios');
      if (!exploreSection) return;

      const exploreTop = exploreSection.offsetTop;
      const currentY = window.scrollY || window.pageYOffset;

      if (isAutoScrollingRef.current) {
        e.preventDefault();
        return;
      }

      if (e.deltaY > 2 && currentY < exploreTop - 24) {
        e.preventDefault();
        smoothScrollTo(exploreTop, 1050);
      } else if (e.deltaY < -2 && currentY > 10 && currentY <= exploreTop + 36) {
        e.preventDefault();
        smoothScrollTo(0, 1050);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      if (activeFrameRef.current !== null) {
        cancelAnimationFrame(activeFrameRef.current);
      }
    };
  }, [isEnabled, smoothScrollTo]);

  return { smoothScrollTo };
}