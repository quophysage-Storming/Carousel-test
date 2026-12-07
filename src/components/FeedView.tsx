import React, { useCallback, useEffect, useRef } from 'react';
import { DESTINATIONS } from '../data/destinations';
import { DestinationCard } from './DestinationCard';
import { useReduceMotion } from '../hooks/useReduceMotion';

export const FeedView: React.FC = () => {
  const reduceMotion = useReduceMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const itemWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const itemVisualRefs = useRef<(HTMLDivElement | null)[]>([]);

  const updateTransitions = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    // Account for the sticky navigation bar height at top of scroll viewport
    const visibleTop = containerRect.top + 60;
    const visibleBottom = containerRect.bottom;

    itemWrapperRefs.current.forEach((wrapper, index) => {
      const visual = itemVisualRefs.current[index];
      if (!wrapper || !visual) return;

      const rect = wrapper.getBoundingClientRect();
      const cardHeight = rect.height || 220;

      // Calculate how much of the card is inside the visible scroll viewport
      const overlapTop = Math.max(rect.top, visibleTop);
      const overlapBottom = Math.min(rect.bottom, visibleBottom);
      const visibleHeight = Math.max(0, overlapBottom - overlapTop);
      const visibleRatio = Math.min(1, Math.max(0, visibleHeight / cardHeight));

      // Mirror SwiftUI scrollTransition:
      // identity (visible inside viewport) -> 1
      // entering/leaving at edges -> smoothly interpolates toward 0
      const phase = visibleRatio >= 0.88 ? 1 : visibleRatio / 0.88;

      const opacity = 0.3 + 0.7 * phase;
      const scale = reduceMotion ? 1 : 0.85 + 0.15 * phase;
      const blur = reduceMotion ? 0 : (1 - phase) * 4;

      visual.style.opacity = opacity.toFixed(3);
      visual.style.transform = `scale(${scale.toFixed(4)})`;
      visual.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
    });
  }, [reduceMotion]);

  useEffect(() => {
    let rafId = 0;
    const scheduleUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateTransitions);
    };

    updateTransitions();

    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener('scroll', scheduleUpdate, { passive: true });
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('scroll', scheduleUpdate);
      resizeObserver.disconnect();
    };
  }, [updateTransitions]);

  return (
    <div className="relative flex h-full flex-col bg-white dark:bg-black">
      <div
        ref={scrollContainerRef}
        className="no-scrollbar flex-1 overflow-y-auto"
      >
        {/* NavigationStack Large Title Header */}
        <header className="sticky top-0 z-10 border-b border-black/5 bg-white/85 px-4 pt-4 pb-3 backdrop-blur-xl dark:border-white/10 dark:bg-black/80">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight text-zinc-950 dark:text-white">
            Explore
          </h1>
        </header>

        {/* LazyVStack(spacing: 16).padding(.horizontal) */}
        <div className="flex flex-col gap-4 px-4 pt-3 pb-6">
          {DESTINATIONS.map((destination, index) => (
            <div
              key={destination.id}
              ref={(el) => {
                itemWrapperRefs.current[index] = el;
              }}
              className="h-[220px] w-full"
            >
              <div
                ref={(el) => {
                  itemVisualRefs.current[index] = el;
                }}
                className="h-full w-full will-change-transform"
              >
                <DestinationCard destination={destination} className="h-full w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
