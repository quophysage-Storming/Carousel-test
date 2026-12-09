import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Film, Search, X } from 'lucide-react';
import {
  getThumbnailUrl,
  isValidFullLengthMovie,
  matchesMovieQuery,
  matchesMovieQueryRelaxed,
  scoreQueryMatch,
  type MovieItem,
} from '../data/movies';
import { M3LoadingIndicator } from './M3LoadingIndicator';

let cachedStaticCatalog: MovieItem[] | null = null;
let staticCatalogPromise: Promise<MovieItem[]> | null = null;

async function loadFullChannelCatalog(): Promise<MovieItem[]> {
  if (cachedStaticCatalog) return cachedStaticCatalog;
  if (!staticCatalogPromise) {
    staticCatalogPromise = fetch('/catalog.json')
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return [];
        const data = (await res.json()) as MovieItem[];
        const valid = Array.isArray(data) ? data.filter(isValidFullLengthMovie) : [];
        if (valid.length > 0) {
          cachedStaticCatalog = valid;
          return valid;
        }
        return [];
      })
      .catch(() => [])
      .finally(() => {
        staticCatalogPromise = null;
      });
  }
  return staticCatalogPromise;
}

interface SearchOverlayProps {
  open: boolean;
  initialQuery?: string;
  catalog: MovieItem[];
  restrictedIds?: Set<string>;
  onClose: () => void;
  onSelectMovie: (movie: MovieItem) => void;
}

const SUGGESTED_QUERIES = ['Action', 'Christmas', 'Comedy', 'Sci-Fi', 'Drama', 'Western'];

function SearchResultCard({ movie, onClick }: { movie: MovieItem; onClick: () => void }) {
  const [thumbMode, setThumbMode] = useState<'hq' | 'mq' | 'gradient'>('hq');

  useEffect(() => {
    setThumbMode('hq');
  }, [movie.videoId]);

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3.5 p-2.5 rounded-2xl text-left transition-colors hover:brightness-95 cursor-pointer"
      style={{ backgroundColor: 'var(--ff-surface-container)' }}
    >
      <div
        className="relative h-[64px] w-[100px] sm:h-[78px] sm:w-[124px] shrink-0 overflow-hidden rounded-xl"
        style={{ background: `linear-gradient(135deg, ${movie.startColor}, ${movie.endColor})` }}
      >
        {thumbMode !== 'gradient' && (
          <img
            src={getThumbnailUrl(movie.videoId, thumbMode)}
            alt={movie.title}
            loading="lazy"
            referrerPolicy="no-referrer"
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

export function SearchOverlay({
  open,
  initialQuery,
  catalog,
  restrictedIds,
  onClose,
  onSelectMovie,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MovieItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const requestSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightQueryRef = useRef('');
  const catalogRef = useRef<MovieItem[]>(catalog);
  catalogRef.current = catalog;
  const restrictedRef = useRef<Set<string>>(restrictedIds || new Set());
  restrictedRef.current = restrictedIds || new Set();

  useEffect(() => {
    if (open) {
      void loadFullChannelCatalog();
      const id = window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 60);
      return () => window.clearTimeout(id);
    }
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    inFlightQueryRef.current = '';
    abortRef.current?.abort();
    setSearching(false);
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const executeRemoteSearch = useCallback(async (trimmed: string) => {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    const seq = ++requestSeqRef.current;
    abortRef.current?.abort();

    if (!trimmed) {
      inFlightQueryRef.current = '';
      setSearching(false);
      setHasSearched(false);
      setSearchError(false);
      setResults([]);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    inFlightQueryRef.current = trimmed.toLowerCase();

    const instantPool = cachedStaticCatalog
      ? [...catalogRef.current, ...cachedStaticCatalog]
      : catalogRef.current;
    const instantSeen = new Set<string>();
    const localMatches: MovieItem[] = [];
    for (const m of instantPool) {
      if (
        isValidFullLengthMovie(m) &&
        !restrictedRef.current.has(m.videoId) &&
        !instantSeen.has(m.videoId) &&
        matchesMovieQuery(trimmed, m)
      ) {
        instantSeen.add(m.videoId);
        localMatches.push(m);
      }
    }
    setResults(localMatches);
    setSearching(true);
    setHasSearched(true);
    setSearchError(false);

    const getMergedFallbackCatalog = async (): Promise<MovieItem[]> => {
      const staticList = await loadFullChannelCatalog();
      const strict: MovieItem[] = [];
      const relaxed: MovieItem[] = [];
      const seen = new Set<string>();
      for (const item of [...catalogRef.current, ...staticList]) {
        if (
          !isValidFullLengthMovie(item) ||
          restrictedRef.current.has(item.videoId) ||
          seen.has(item.videoId)
        ) {
          continue;
        }
        if (matchesMovieQuery(trimmed, item)) {
          seen.add(item.videoId);
          strict.push(item);
        } else if (matchesMovieQueryRelaxed(trimmed, item)) {
          seen.add(item.videoId);
          relaxed.push(item);
        }
      }
      const qLow = trimmed.toLowerCase();
      strict.sort((a, b) => scoreQueryMatch(qLow, b.title) - scoreQueryMatch(qLow, a.title));
      relaxed.sort((a, b) => scoreQueryMatch(qLow, b.title) - scoreQueryMatch(qLow, a.title));
      return [...strict, ...relaxed];
    };

    const fetchWithRetry = async (attempt: number): Promise<MovieItem[] | null> => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('text/html')) {
          // Static host fallback (e.g. Cloudflare Pages SPA without edge functions)
          return null;
        }
        if (!res.ok || !ct.includes('application/json')) throw new Error('Search error');
        const data = (await res.json()) as { results?: MovieItem[] };
        return Array.isArray(data.results) ? data.results : [];
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') throw err;
        if (attempt < 1 && !controller.signal.aborted) {
          await new Promise((r) => window.setTimeout(r, 250));
          return fetchWithRetry(attempt + 1);
        }
        throw err;
      }
    };

    try {
      const remoteList = await fetchWithRetry(0);
      if (requestSeqRef.current !== seq) return;
      const fallbackPool = await getMergedFallbackCatalog();
      if (requestSeqRef.current !== seq) return;
      const merged: MovieItem[] = [];
      const seen = new Set<string>();
      for (const item of [...(remoteList || []), ...fallbackPool]) {
        if (
          !isValidFullLengthMovie(item) ||
          restrictedRef.current.has(item.videoId) ||
          seen.has(item.videoId)
        ) {
          continue;
        }
        seen.add(item.videoId);
        merged.push(item);
      }
      setResults(merged);
      setSearchError(false);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      if (requestSeqRef.current !== seq) return;
      const fallbackPool = await getMergedFallbackCatalog();
      if (requestSeqRef.current !== seq) return;
      setResults(fallbackPool);
      setSearchError(false);
    } finally {
      if (requestSeqRef.current === seq) {
        inFlightQueryRef.current = '';
        setSearching(false);
        // Hide keyboard when search completes so full result list stays visible until user taps input again
        inputRef.current?.blur();
      }
    }
  }, []);

  const consumedInitialRef = useRef('');
  useEffect(() => {
    const trimmed = (initialQuery || '').trim();
    if (open && trimmed && consumedInitialRef.current !== trimmed) {
      consumedInitialRef.current = trimmed;
      setQuery(trimmed);
      void executeRemoteSearch(trimmed);
    }
  }, [open, initialQuery, executeRemoteSearch]);

  const handleQueryChange = (nextVal: string) => {
    setQuery(nextVal);
    const trimmed = nextVal.trim();

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (!trimmed) {
      requestSeqRef.current++;
      inFlightQueryRef.current = '';
      abortRef.current?.abort();
      setSearching(false);
      setHasSearched(false);
      setSearchError(false);
      setResults([]);
      return;
    }

    // Immediate instant catalog feedback + loading indicator (prevents any blank gap while typing)
    const instantPool = cachedStaticCatalog
      ? [...catalogRef.current, ...cachedStaticCatalog]
      : catalogRef.current;
    const instantSeen = new Set<string>();
    const instantMatches: MovieItem[] = [];
    for (const m of instantPool) {
      if (
        isValidFullLengthMovie(m) &&
        !restrictedRef.current.has(m.videoId) &&
        !instantSeen.has(m.videoId) &&
        matchesMovieQuery(trimmed, m)
      ) {
        instantSeen.add(m.videoId);
        instantMatches.push(m);
      }
    }
    setResults(instantMatches);
    setHasSearched(true);
    setSearchError(false);
    setSearching(true);

    debounceTimerRef.current = window.setTimeout(() => {
      void executeRemoteSearch(trimmed);
    }, 220);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    inputRef.current?.blur();
    if (searching && inFlightQueryRef.current === trimmed.toLowerCase()) {
      return;
    }
    void executeRemoteSearch(trimmed);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[2147483000] flex flex-col h-dvh w-full"
      style={{ backgroundColor: 'var(--ff-bg)', color: 'var(--ff-on-surface)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Search movies"
    >
      <div
        className="mx-auto w-full max-w-[840px] flex flex-col flex-1 min-h-0 px-2 sm:px-4"
        style={{
          paddingTop: 'max(12px, env(safe-area-inset-top))',
          paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
        }}
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-center h-14 px-2 rounded-[28px] border shrink-0 gap-1"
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
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search Here"
            className="flex-1 min-w-0 bg-transparent px-2 text-[15px] outline-none placeholder:opacity-75 [&::-webkit-search-cancel-button]:hidden"
            style={{ color: 'var(--ff-on-surface)' }}
          />

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                handleQueryChange('');
                inputRef.current?.focus({ preventScroll: true });
              }}
              aria-label="Clear search"
              className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
              style={{ color: 'var(--ff-on-surface-variant)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            aria-label="Search"
            className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--ff-primary-container)',
              color: 'var(--ff-on-primary-container)',
            }}
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Inline compact indicator when showing instant matches while remote results load */}
        {searching && results.length > 0 && (
          <div className="flex items-center gap-3.5 px-3 py-3 mt-2 shrink-0">
            <M3LoadingIndicator size={52} />
            <span className="text-sm font-medium" style={{ color: 'var(--ff-on-surface-variant)' }}>
              Searching movies across all channels...
            </span>
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto overscroll-contain mt-3 px-1.5 space-y-2.5"
          onTouchStart={() => inputRef.current?.blur()}
          onScroll={() => {
            if (document.activeElement === inputRef.current) {
              inputRef.current?.blur();
            }
          }}
        >
          {!hasSearched && !searching && (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4">
              <div
                className="h-16 w-16 rounded-full flex items-center justify-center mb-3.5"
                style={{
                  backgroundColor: 'var(--ff-primary-container)',
                  color: 'var(--ff-on-primary-container)',
                }}
              >
                <Search className="w-7 h-7" />
              </div>
              <p className="font-display text-lg font-semibold">Search all movie channels</p>
              <p className="mt-1 text-sm max-w-xs" style={{ color: 'var(--ff-on-surface-variant)' }}>
                Type any movie title to search full-length movies across all 9 channels.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 max-w-sm">
                {SUGGESTED_QUERIES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      void executeRemoteSearch(term);
                    }}
                    className="px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--ff-surface-container)',
                      color: 'var(--ff-on-surface)',
                      border: '1px solid color-mix(in srgb, var(--ff-outline) 32%, transparent)',
                    }}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Prominent centered large loading indicator when awaiting remote search with no instant matches */}
          {searching && results.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4">
              <M3LoadingIndicator size={76} />
              <p className="mt-4 font-display text-base font-semibold">
                Searching movies across channels...
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--ff-on-surface-variant)' }}>
                Checking full-length movies for &ldquo;{query.trim()}&rdquo;
              </p>
            </div>
          )}

          {hasSearched && !searching && results.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4">
              <div
                className="h-16 w-16 rounded-full flex items-center justify-center mb-3.5"
                style={{
                  backgroundColor: 'var(--ff-surface-container)',
                  color: 'var(--ff-primary)',
                }}
              >
                <Film className="w-7 h-7" />
              </div>
              <h3 className="font-display text-lg font-bold">
                {searchError ? 'Search temporarily unavailable' : 'Movie not available'}
              </h3>
              <p className="mt-1 text-sm max-w-xs" style={{ color: 'var(--ff-on-surface-variant)' }}>
                {searchError
                  ? 'Please check your connection and tap Retry to search across all channels.'
                  : `We searched every channel for “${query.trim()}” and no full movie matched.`}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (searchError && query.trim()) {
                      void executeRemoteSearch(query.trim());
                    } else {
                      handleQueryChange('');
                      inputRef.current?.focus({ preventScroll: true });
                    }
                  }}
                  className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--ff-primary-container)',
                    color: 'var(--ff-on-primary-container)',
                  }}
                >
                  {searchError ? 'Retry search' : 'Try another search'}
                </button>
              </div>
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
