import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Film, Search, X } from 'lucide-react';
import { getThumbnailUrl, matchesMovieQuery, type MovieItem } from '../data/movies';
import { M3LoadingIndicator } from './M3LoadingIndicator';

interface SearchOverlayProps {
  open: boolean;
  catalog: MovieItem[];
  onClose: () => void;
  onSelectMovie: (movie: MovieItem) => void;
}

function SearchResultCard({ movie, onClick }: { movie: MovieItem; onClick: () => void }) {
  const [thumbMode, setThumbMode] = useState<'hq' | 'mq' | 'gradient'>('hq');

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3.5 p-2.5 rounded-2xl text-left transition-colors hover:brightness-95 cursor-pointer"
      style={{ backgroundColor: 'var(--ff-surface-container)' }}
    >
      <div
        className="relative h-[78px] w-[124px] shrink-0 overflow-hidden rounded-xl"
        style={{ background: `linear-gradient(135deg, ${movie.startColor}, ${movie.endColor})` }}
      >
        {thumbMode !== 'gradient' && (
          <img
            src={getThumbnailUrl(movie.videoId, thumbMode)}
            alt={movie.title}
            loading="lazy"
            onError={() => setThumbMode((prev) => (prev === 'hq' ? 'mq' : 'gradient'))}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-display text-[15px] font-semibold leading-snug line-clamp-2">
          {movie.title}
        </h3>
        <p className="mt-1 text-[12.5px]" style={{ color: 'var(--ff-on-surface-variant)' }}>
          {movie.durationLabel ? `Full Movie · ${movie.durationLabel}` : 'Full Movie'}
        </p>
      </div>
    </button>
  );
}

export function SearchOverlay({ open, catalog, onClose, onSelectMovie }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MovieItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [open]);

  const runSearch = async (raw: string) => {
    const trimmed = raw.trim();
    const seq = ++requestSeqRef.current;

    if (!trimmed) {
      setSearching(false);
      setHasSearched(false);
      setResults([]);
      return;
    }

    const localMatches = catalog.filter((m) => matchesMovieQuery(trimmed, m));
    setResults(localMatches);
    setSearching(true);
    setHasSearched(true);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
      if (!res.ok) throw new Error('Search error');
      const data = (await res.json()) as { results?: MovieItem[] };
      if (requestSeqRef.current !== seq) return;
      setResults(Array.isArray(data.results) ? data.results : localMatches);
    } catch {
      if (requestSeqRef.current !== seq) return;
      setResults(localMatches);
    } finally {
      if (requestSeqRef.current === seq) {
        setSearching(false);
      }
    }
  };

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      requestSeqRef.current++;
      setSearching(false);
      setHasSearched(false);
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      void runSearch(trimmed);
    }, 320);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col"
      style={{ backgroundColor: 'var(--ff-bg)', color: 'var(--ff-on-surface)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Search movies"
    >
      <div className="mx-auto w-full max-w-[780px] flex flex-col flex-1 min-h-0 px-2 pt-3 pb-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch(query);
          }}
          className="flex items-center h-14 px-2 rounded-[28px] border"
          style={{
            backgroundColor: 'var(--ff-surface-container)',
            borderColor: 'color-mix(in srgb, var(--ff-outline) 35%, transparent)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            style={{ color: 'var(--ff-on-surface)' }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Here"
            className="flex-1 min-w-0 bg-transparent px-2 text-[15px] outline-none placeholder:opacity-75"
            style={{ color: 'var(--ff-on-surface)' }}
          />

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
              style={{ color: 'var(--ff-on-surface-variant)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {searching && (
          <div className="flex items-center gap-3 px-4 py-3 mt-2">
            <M3LoadingIndicator size={40} />
            <span className="text-sm font-medium" style={{ color: 'var(--ff-on-surface-variant)' }}>
              Searching movies across channels...
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto mt-3 px-1.5 space-y-2.5">
          {!hasSearched && !searching && (
            <div className="flex flex-col items-center justify-center text-center py-16 px-4">
              <div
                className="h-14 w-14 rounded-full flex items-center justify-center mb-3"
                style={{
                  backgroundColor: 'var(--ff-primary-container)',
                  color: 'var(--ff-on-primary-container)',
                }}
              >
                <Search className="w-6 h-6" />
              </div>
              <p className="font-display text-base font-semibold">Search all movie channels</p>
              <p className="mt-1 text-sm" style={{ color: 'var(--ff-on-surface-variant)' }}>
                Type any movie title to search across all 9 full-movie channels.
              </p>
            </div>
          )}

          {hasSearched && !searching && results.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center py-16 px-4">
              <div
                className="h-14 w-14 rounded-full flex items-center justify-center mb-3"
                style={{
                  backgroundColor: 'var(--ff-surface-container)',
                  color: 'var(--ff-primary)',
                }}
              >
                <Film className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold">Movie not available</h3>
              <p className="mt-1 text-sm max-w-xs" style={{ color: 'var(--ff-on-surface-variant)' }}>
                We searched every channel for &ldquo;{query.trim()}&rdquo; and no full movie matched.
              </p>
            </div>
          )}

          {results.map((movie) => (
            <SearchResultCard
              key={movie.videoId}
              movie={movie}
              onClick={() => onSelectMovie(movie)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
