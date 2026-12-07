import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DESTINATIONS } from '../data/destinations';
import { DestinationCard } from './DestinationCard';
import { PageDots } from './PageDots';
import { useReduceMotion } from '../hooks/useReduceMotion';

export const CarouselView: React.FC = () => {
  const reduceMotion = useReduceMotion();
  const [snaps, setSnaps] = useState(true);
  const [currentId, setCurrentId] = useState<string>(DESTINATIONS[0].id);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardVisualRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
  }>({ isDown: false, startX: 0, scrollLeft: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const updateVisualEffects = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const width = containerRect.width;
    if (width <= 0) return;

    let closestId = DESTINATIONS[0].id;
    let closestDistance = Number.POSITIVE_INFINITY;

    cardWrapperRefs.current.forEach((wrapper, index) => {
      const visual = cardVisualRefs.current[index];
      if (!wrapper || !visual) return;

      const cardRect = wrapper.getBoundingClientRect();
      const frameMidX = cardRect.left - containerRect.left + cardRect.width / 2;
      const distanceFromCenter = Math.abs(frameMidX - width / 2);

      if (distanceFromCenter < closestDistance) {
        closestDistance = distanceFromCenter;
        closestId = DESTINATIONS[index].id;
      }

      // SwiftUI progress(_ proxy: GeometryProxy):
      // min(max((frame.midX - width / 2) / width, -1), 1)
      const rawProgress = (frameMidX - width / 2) / width;
      const progress = reduceMotion ? 0 : Math.min(Math.max(rawProgress, -1), 1);

      const rotateY = progress * -25;
      const scale = 1 - Math.abs(progress) * 0.12;
      const offsetY = Math.abs(progress) * 30;

      visual.style.transform = `perspective(1000px) translateY(${offsetY.toFixed(
        2
      )}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    });

    setCurrentId((prev) => (prev === closestId ? prev : closestId));
  }, [reduceMotion]);

  useEffect(() => {
    let rafId = 0;
    const scheduleUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateVisualEffects);
    };

    updateVisualEffects();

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
  }, [updateVisualEffects]);

  const scrollToCard = useCallback(
    (id: string) => {
      const index = DESTINATIONS.findIndex((d) => d.id === id);
      const container = scrollContainerRef.current;
      const wrapper = cardWrapperRefs.current[index];
      if (!container || !wrapper) return;

      const targetLeft =
        wrapper.offsetLeft - (container.clientWidth - wrapper.clientWidth) / 2;

      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
      setCurrentId(id);
    },
    [reduceMotion]
  );

  // Desktop pointer drag support so mouse users can scrub smoothly
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const container = scrollContainerRef.current;
    if (!container) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: container.scrollLeft,
    };
    setIsDragging(true);
    container.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const dx = e.clientX - dragStateRef.current.startX;
    container.scrollLeft = dragStateRef.current.scrollLeft - dx;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    setIsDragging(false);
    const container = scrollContainerRef.current;
    if (container && container.hasPointerCapture(e.pointerId)) {
      container.releasePointerCapture(e.pointerId);
    }
  };

  // Allow vertical mouse wheel over carousel to scroll horizontally
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      container.scrollLeft += e.deltaY;
    }
  };

  return (
    <div className="flex h-full flex-col bg-white dark:bg-black">
      {/* NavigationStack Title + Toolbar Snap Toggle */}
      <header className="flex items-center justify-between border-b border-black/5 bg-white/85 px-4 pt-4 pb-3 backdrop-blur-xl dark:border-white/10 dark:bg-black/80">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight text-zinc-950 dark:text-white">
          Featured
        </h1>

        <label className="flex cursor-pointer items-center gap-2.5 select-none">
          <span className="text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
            Snap
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={snaps}
            aria-label="Snap"
            onClick={() => setSnaps((s) => !s)}
            className={`relative inline-flex h-[31px] w-[51px] shrink-0 cursor-pointer rounded-full p-[2px] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${
              snaps ? 'bg-[#34C759]' : 'bg-[#E9E9EA] dark:bg-[#39393D]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.15),0_1px_1px_rgba(0,0,0,0.16)] transition-transform duration-200 ${
                snaps ? 'translate-x-[20px]' : 'translate-x-0'
              }`}
            />
          </button>
        </label>
      </header>

      {/* VStack(spacing: 24) */}
      <div className="flex flex-1 flex-col justify-center gap-6 overflow-hidden">
        {/* ScrollView(.horizontal) with centered snap margins */}
        <div
          ref={scrollContainerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          style={{
            scrollSnapType: snaps && !isDragging ? 'x mandatory' : 'none',
          }}
          className={`no-scrollbar flex items-center gap-4 overflow-x-auto py-10 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div
            aria-hidden="true"
            style={{ width: 'calc(10% + 11.1px)' }}
            className="shrink-0"
          />
          {DESTINATIONS.map((destination, index) => (
            <div
              key={destination.id}
              ref={(el) => {
                cardWrapperRefs.current[index] = el;
              }}
              style={{
                // Matches .containerRelativeFrame(.horizontal, count: 5, span: 4, spacing: 16)
                width: 'calc((100% - 64px) * 0.8 - 3px)',
                scrollSnapAlign: snaps ? 'center' : 'none',
              }}
              className="h-[420px] shrink-0"
            >
              <div
                ref={(el) => {
                  cardVisualRefs.current[index] = el;
                }}
                className="h-full w-full will-change-transform"
              >
                <DestinationCard destination={destination} className="h-full w-full" />
              </div>
            </div>
          ))}
          <div
            aria-hidden="true"
            style={{ width: 'calc(10% + 11.1px)' }}
            className="shrink-0"
          />
        </div>

        <PageDots
          ids={DESTINATIONS.map((d) => d.id)}
          currentId={currentId}
          onSelect={scrollToCard}
        />
      </div>
    </div>
  );
};
