import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clapperboard, Play } from 'lucide-react';
import { getThumbnailUrl, type MovieItem } from '../data/movies';
import { useReduceMotion } from '../hooks/useReduceMotion';

interface CarouselViewProps {
  movies: MovieItem[];
  tabKey: string;
  onSelectMovie: (movie: MovieItem) => void;
  emptyMode?: 'history' | 'feed';
}

interface CardDomRefs {
  button: HTMLButtonElement | null;
  img: HTMLImageElement | null;
}

function MoviePosterCard({
  movie,
  index,
  onSelect,
  shouldBlockClick,
  registerRefs,
}: {
  movie: MovieItem;
  index: number;
  onSelect: () => void;
  shouldBlockClick: () => boolean;
  registerRefs: (idx: number, refs: CardDomRefs) => void;
}) {
  const [thumbMode, setThumbMode] = useState<'hq' | 'mq' | 'gradient'>('hq');
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setThumbMode('hq');
  }, [movie.videoId]);

  useEffect(() => {
    registerRefs(index, { button: btnRef.current, img: imgRef.current });
    return () => registerRefs(index, { button: null, img: null });
  }, [index, registerRefs, thumbMode]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={(e) => {
        if (shouldBlockClick()) {
          e.preventDefault();
          return;
        }
        onSelect();
      }}
      onDragStart={(e) => e.preventDefault()}
      className="ff-motion-card relative shrink-0 snap-center overflow-hidden rounded-[28px] text-left focus:outline-none focus-visible:ring-2 cursor-pointer group will-change-transform select-none"
      style={{
        width: 'var(--ff-card-w)',
        height: 'clamp(260px, calc(100dvh - 356px), 440px)',
        background: `linear-gradient(135deg, ${movie.startColor}, ${movie.endColor})`,
        transformOrigin: 'center center',
        boxShadow: '0 16px 36px rgba(0, 0, 0, 0.30)',
      }}
      aria-label={`Watch ${movie.title}`}
    >
      {thumbMode !== 'gradient' && (
        <img
          ref={imgRef}
          src={getThumbnailUrl(movie.videoId, thumbMode)}
          alt={movie.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setThumbMode((prev) => (prev === 'hq' ? 'mq' : 'gradient'))}
          className="absolute inset-0 h-full w-full object-cover will-change-transform pointer-events-none"
          style={{
            transform: 'scale(1.08)',
          }}
        />
      )}

      <div
        className="absolute inset-x-0 bottom-0 h-[58%] pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.58) 58%, rgba(0,0,0,0) 100%)',
        }}
      />

      <span
        className="absolute top-3.5 right-3.5 h-9 w-9 rounded-full flex items-center justify-center bg-black/55 backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 pointer-events-none"
        aria-hidden="true"
      >
        <Play className="w-4 h-4 text-white fill-white ml-0.5" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-4 pointer-events-none">
        <h3 className="font-display text-[15px] font-bold leading-snug text-white line-clamp-2">
          {movie.title}
        </h3>
        <p className="mt-1.5 text-[12px] font-medium text-white/80">
          Full Movie · Tap to Watch
        </p>
      </div>
    </button>
  );
}

export function CarouselView({
  movies,
  tabKey,
  onSelectMovie,
  emptyMode = 'feed',
}: CarouselViewProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<CardDomRefs>>([]);
  const activeIndexRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const dragStateRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const blockNextClickRef = useRef(false);

  const reduceMotion = useReduceMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const registerCardRefs = useCallback((idx: number, refs: CardDomRefs) => {
    cardRefs.current[idx] = refs;
  }, []);

  const applyVisualEffects = useCallback(() => {
    rafRef.current = null;
    const scroller = scrollerRef.current;
    if (!scroller || movies.length === 0) return;

    const viewportCenter = scroller.scrollLeft + scroller.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Number.POSITIVE_INFINITY;

    for (let i = 0; i < movies.length; i++) {
      const entry = cardRefs.current[i];
      const btn = entry?.button;
      if (!btn) continue;

      const cardWidth = btn.offsetWidth || 260;
      const stride = cardWidth + 16; // matches gap-4 (16px)
      const cardCenter = btn.offsetLeft + cardWidth / 2;
      const dist = cardCenter - viewportCenter;
      const absDist = Math.abs(dist);

      if (absDist < minDist) {
        minDist = absDist;
        closestIdx = i;
      }

      const norm = dist / stride;
      const clamped = Math.max(-2.2, Math.min(2.2, norm));
      const absNorm = Math.abs(clamped);

      if (reduceMotion) {
        btn.style.transform = '';
        btn.style.opacity = '1';
        btn.style.filter = '';
        btn.style.zIndex = String(i === closestIdx ? 20 : 10);
        if (entry.img) {
          entry.img.style.transform = 'scale(1.04)';
        }
        continue;
      }

      // Skip expensive fractional math for far off-screen cards while keeping sane resting transform
      if (absNorm > 2.15) {
        btn.style.transform = `perspective(1200px) rotateY(${(clamped > 0 ? -18 : 18).toFixed(1)}deg) scale(0.84) translateY(12px)`;
        btn.style.opacity = '0.55';
        btn.style.filter = 'brightness(0.76)';
        btn.style.zIndex = '1';
        continue;
      }

      const scale = Math.max(0.84, 1 - Math.min(1.25, absNorm) * 0.115);
      const rotateY = Math.max(-18, Math.min(18, -clamped * 14));
      const translateY = Math.min(1.25, absNorm) * 10;
      const opacity = Math.max(0.55, 1 - Math.min(1.4, absNorm) * 0.24);
      const brightness = Math.max(0.76, 1 - Math.min(1.2, absNorm) * 0.18);
      const zIndex = Math.max(1, Math.round(30 - absNorm * 10));

      btn.style.transform = `perspective(1200px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)}) translate3d(0, ${translateY.toFixed(1)}px, 0)`;
      btn.style.opacity = opacity.toFixed(3);
      btn.style.filter = `brightness(${brightness.toFixed(3)})`;
      btn.style.zIndex = String(zIndex);

      if (entry.img) {
        const parallaxX = Math.max(-16, Math.min(16, -clamped * 14));
        entry.img.style.transform = `translate3d(${parallaxX.toFixed(2)}px, 0, 0) scale(1.10)`;
      }
    }

    if (closestIdx !== activeIndexRef.current) {
      activeIndexRef.current = closestIdx;
      setActiveIndex(closestIdx);
    }
  }, [movies.length, reduceMotion]);

  const scheduleVisualUpdate = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(applyVisualEffects);
  }, [applyVisualEffects]);

  // Reset scroll to index 0 ONLY when switching tabs (Home / Trending / History)
  useEffect(() => {
    activeIndexRef.current = 0;
    setActiveIndex(0);
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ left: 0, behavior: 'auto' });
    }
    scheduleVisualUpdate();
  }, [tabKey, scheduleVisualUpdate]);

  // Keep refs array trimmed and re-apply visual transforms whenever movie list updates
  useEffect(() => {
    cardRefs.current.length = movies.length;
    scheduleVisualUpdate();
  }, [movies, scheduleVisualUpdate]);

  // Observe container resize so center padding & 3D perspective stay locked on resize/rotation
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const ro = new ResizeObserver(() => {
      scheduleVisualUpdate();
    });
    ro.observe(scroller);
    window.addEventListener('resize', scheduleVisualUpdate);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', scheduleVisualUpdate);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [scheduleVisualUpdate]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const scroller = scrollerRef.current;
      if (!scroller || movies.length === 0) return;
      const clampedIdx = Math.max(0, Math.min(movies.length - 1, index));
      const targetBtn = cardRefs.current[clampedIdx]?.button;
      if (!targetBtn) return;

      const targetLeft =
        targetBtn.offsetLeft + targetBtn.offsetWidth / 2 - scroller.clientWidth / 2;
      scroller.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    },
    [movies.length, reduceMotion]
  );

  // Convert vertical mouse-wheel scrolling over the carousel into smooth horizontal scrolling
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      scroller.scrollLeft += e.deltaY * 1.15;
    }
  };

  // Mouse drag-to-scroll support for desktop browsers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: scroller.scrollLeft,
      moved: false,
    };
    blockNextClickRef.current = false;
    setIsDragging(true);
    scroller.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) {
      drag.moved = true;
      blockNextClickRef.current = true;
    }
    scroller.scrollLeft = drag.startScrollLeft - dx;
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    const scroller = scrollerRef.current;
    drag.active = false;
    setIsDragging(false);

    if (scroller && scroller.hasPointerCapture(drag.pointerId)) {
      scroller.releasePointerCapture(drag.pointerId);
    }

    if (drag.moved) {
      // Settle smoothly to nearest centered movie card after releasing mouse drag
      const targetIdx = activeIndexRef.current;
      requestAnimationFrame(() => scrollToIndex(targetIdx));
      window.setTimeout(() => {
        blockNextClickRef.current = false;
      }, 60);
    } else {
      blockNextClickRef.current = false;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToIndex(activeIndexRef.current - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToIndex(activeIndexRef.current + 1);
    }
  };

  const dotCount = Math.min(10, movies.length);
  const activeDot = useMemo(() => {
    if (dotCount <= 1 || movies.length <= 1) return 0;
    if (movies.length <= 10) return activeIndex;
    return Math.round((activeIndex * (dotCount - 1)) / (movies.length - 1));
  }, [activeIndex, dotCount, movies.length]);

  if (movies.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div
          className="h-16 w-16 rounded-full flex items-center justify-center mb-4"
          style={{
            backgroundColor: 'var(--ff-primary-container)',
            color: 'var(--ff-on-primary-container)',
          }}
        >
          <Clapperboard className="w-7 h-7" />
        </div>
        <h2 className="font-display text-lg font-bold">
          {emptyMode === 'history' ? 'No watch history yet' : 'No movies loaded'}
        </h2>
        <p className="mt-1 text-sm max-w-xs" style={{ color: 'var(--ff-on-surface-variant)' }}>
          {emptyMode === 'history'
            ? 'Movies you watch on Free flix appear here for instant replay.'
            : 'Try refreshing or searching for a movie title above.'}
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex-1 flex flex-col justify-center min-h-0 relative select-none outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Featured full movies"
    >
      <div
        className="relative flex items-center w-full"
        style={{
          ['--ff-card-w' as string]: 'clamp(192px, 64vw, 316px)',
        }}
      >
        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous movie"
          className="hidden md:flex absolute left-4 z-40 h-11 w-11 items-center justify-center rounded-full border transition-opacity disabled:opacity-25 cursor-pointer"
          style={{
            backgroundColor: 'var(--ff-surface-elevated)',
            borderColor: 'var(--ff-outline)',
            color: 'var(--ff-on-surface)',
          }}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={scheduleVisualUpdate}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={`no-scrollbar flex w-full items-center gap-4 overflow-x-auto py-4 ${
            isDragging ? 'snap-none cursor-grabbing' : 'snap-x snap-mandatory md:cursor-grab'
          }`}
          style={{
            paddingInline: 'calc(50% - var(--ff-card-w) / 2)',
            overscrollBehaviorX: 'contain',
            touchAction: 'pan-x pan-y',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {movies.map((movie, idx) => (
            <MoviePosterCard
              key={movie.videoId}
              movie={movie}
              index={idx}
              onSelect={() => onSelectMovie(movie)}
              shouldBlockClick={() => blockNextClickRef.current}
              registerRefs={registerCardRefs}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex + 1)}
          disabled={activeIndex >= movies.length - 1}
          aria-label="Next movie"
          className="hidden md:flex absolute right-4 z-40 h-11 w-11 items-center justify-center rounded-full border transition-opacity disabled:opacity-25 cursor-pointer"
          style={{
            backgroundColor: 'var(--ff-surface-elevated)',
            borderColor: 'var(--ff-outline)',
            color: 'var(--ff-on-surface)',
          }}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {dotCount > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-1 pb-1" aria-label="Movie position">
          {Array.from({ length: dotCount }).map((_, idx) => {
            const isActive = idx === activeDot;
            const targetIdx =
              movies.length <= 10
                ? idx
                : Math.round((idx * (movies.length - 1)) / (dotCount - 1));
            return (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToIndex(targetIdx)}
                aria-label={`Jump to movie ${targetIdx + 1}`}
                className="h-2 rounded-full transition-all duration-200 cursor-pointer"
                style={{
                  width: isActive ? 22 : 8,
                  backgroundColor: isActive ? 'var(--ff-primary)' : 'var(--ff-on-surface)',
                  opacity: isActive ? 1 : 0.25,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
