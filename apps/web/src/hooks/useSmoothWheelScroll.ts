import { useEffect, useCallback, useRef } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function useSmoothWheelScroll(isEnabled: boolean) {
  const isAutoScrollingRef = useRef(false);
  const activeFrameRef = useRef<number | null>(null);

  const smoothScrollTo = useCallback((targetY: number, duration = 950) => {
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

      // Abaikan mikro-getaran trackpad
      if (Math.abs(e.deltaY) < 4) return;

      // 1. Dari Hero scroll ke bawah -> kunci pas ke puncak Explore Portfolio
      if (e.deltaY > 0 && currentY < exploreTop - 24) {
        e.preventDefault();
        smoothScrollTo(exploreTop, 950);
        return;
      }

      // 2. Dari footer / area bawah dekat puncak Explore scroll ke atas -> rapikan pas ke exploreTop
      if (
        e.deltaY < 0 &&
        currentY > exploreTop + 12 &&
        currentY <= exploreTop + 180
      ) {
        e.preventDefault();
        smoothScrollTo(exploreTop, 500);
        return;
      }

      // 3. Jika sudah pas di puncak Explore Portfolio lalu scroll ke atas -> kembali ke Hero
      if (e.deltaY < 0 && currentY > 10 && currentY <= exploreTop + 12) {
        e.preventDefault();
        smoothScrollTo(0, 950);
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