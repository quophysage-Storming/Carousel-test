import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clapperboard, Play } from 'lucide-react';
import { getThumbnailUrl, type MovieItem } from '../data/movies';
import { useReduceMotion } from '../hooks/useReduceMotion';

interface CarouselViewProps {
  movies: MovieItem[];
  onSelectMovie: (movie: MovieItem) => void;
  emptyMode?: 'history' | 'feed';
}

function MoviePosterCard({
  movie,
  offset,
  reduceMotion,
  onSelect,
  setCardRef,
}: {
  movie: MovieItem;
  offset: number;
  reduceMotion: boolean;
  onSelect: () => void;
  setCardRef: (el: HTMLButtonElement | null) => void;
}) {
  const [thumbMode, setThumbMode] = useState<'hq' | 'mq' | 'gradient'>('hq');

  const clamped = Math.max(-1.6, Math.min(1.6, offset));
  const absOffset = Math.abs(clamped);
  const scale = reduceMotion ? 1 : Math.max(0.84, 1 - absOffset * 0.085);
  const rotateY = reduceMotion ? 0 : -clamped * 15;
  const translateY = reduceMotion ? 0 : absOffset * 10;
  const opacity = reduceMotion ? 1 : Math.max(0.66, 1 - absOffset * 0.16);

  return (
    <button
      ref={setCardRef}
      type="button"
      onClick={onSelect}
      className="ff-motion-card relative shrink-0 snap-center overflow-hidden rounded-[28px] text-left focus:outline-none focus-visible:ring-2 cursor-pointer group"
      style={{
        width: 'clamp(228px, 60vw, 292px)',
        height: 'clamp(296px, 44vh, 368px)',
        background: `linear-gradient(135deg, ${movie.startColor}, ${movie.endColor})`,
        transform: reduceMotion
          ? undefined
          : `perspective(1200px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)}) translateY(${translateY.toFixed(1)}px)`,
        opacity,
        transition: 'transform 120ms ease-out, opacity 120ms ease-out',
        boxShadow: '0 14px 32px rgba(0, 0, 0, 0.28)',
      }}
      aria-label={`Watch ${movie.title}`}
    >
      {thumbMode !== 'gradient' && (
        <img
          src={getThumbnailUrl(movie.videoId, thumbMode)}
          alt={movie.title}
          loading="lazy"
          decoding="async"
          onError={() => setThumbMode((prev) => (prev === 'hq' ? 'mq' : 'gradient'))}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}

      <div
        className="absolute inset-x-0 bottom-0 h-[56%]"
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.56) 58%, rgba(0,0,0,0) 100%)',
        }}
      />

      <span
        className="absolute top-3.5 right-3.5 h-9 w-9 rounded-full flex items-center justify-center bg-black/55 backdrop-blur-sm transition-transform group-hover:scale-110"
        aria-hidden="true"
      >
        <Play className="w-4 h-4 text-white fill-white ml-0.5" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-4">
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

export function CarouselView({ movies, onSelectMovie, emptyMode = 'feed' }: CarouselViewProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReduceMotion();
  const [offsets, setOffsets] = useState<number[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const recalcPositions = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || movies.length === 0) return;
    const rect = scroller.getBoundingClientRect();
    const viewportCenter = rect.left + rect.width / 2;

    let closestIdx = 0;
    let minDist = Number.POSITIVE_INFINITY;
    const nextOffsets: number[] = [];

    for (let i = 0; i < movies.length; i++) {
      const card = cardRefs.current[i];
      if (!card) {
        nextOffsets.push(i - activeIndex);
        continue;
      }
      const cRect = card.getBoundingClientRect();
      const cardCenter = cRect.left + cRect.width / 2;
      const dist = cardCenter - viewportCenter;
      const norm = cRect.width > 0 ? dist / (cRect.width + 14) : 0;
      nextOffsets.push(norm);
      if (Math.abs(dist) < minDist) {
        minDist = Math.abs(dist);
        closestIdx = i;
      }
    }
    setOffsets(nextOffsets);
    setActiveIndex(closestIdx);
  }, [movies.length, activeIndex]);

  useEffect(() => {
    setActiveIndex(0);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    const id = requestAnimationFrame(recalcPositions);
    return () => cancelAnimationFrame(id);
  }, [movies, recalcPositions]);

  useEffect(() => {
    const onResize = () => recalcPositions();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [recalcPositions]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const clampedIdx = Math.max(0, Math.min(movies.length - 1, index));
      const card = cardRefs.current[clampedIdx];
      if (card) {
        card.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    },
    [movies.length, reduceMotion]
  );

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
    <div className="flex-1 flex flex-col justify-center min-h-0 relative select-none">
      <div className="relative flex items-center w-full">
        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous movie"
          className="hidden md:flex absolute left-4 z-20 h-11 w-11 items-center justify-center rounded-full border transition-opacity disabled:opacity-25 cursor-pointer"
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
          onScroll={recalcPositions}
          className="no-scrollbar flex w-full items-center gap-4 overflow-x-auto snap-x snap-mandatory py-5"
          style={{
            paddingInline: 'max(24px, calc(50% - clamp(114px, 30vw, 146px)))',
          }}
        >
          {movies.map((movie, idx) => (
            <MoviePosterCard
              key={movie.videoId}
              movie={movie}
              offset={offsets[idx] ?? idx - activeIndex}
              reduceMotion={reduceMotion}
              onSelect={() => onSelectMovie(movie)}
              setCardRef={(el) => {
                cardRefs.current[idx] = el;
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex + 1)}
          disabled={activeIndex >= movies.length - 1}
          aria-label="Next movie"
          className="hidden md:flex absolute right-4 z-20 h-11 w-11 items-center justify-center rounded-full border transition-opacity disabled:opacity-25 cursor-pointer"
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
        <div className="flex items-center justify-center gap-1.5 mt-2 pb-1" aria-label="Movie position">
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
