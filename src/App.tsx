import { useCallback, useEffect, useMemo, useState } from 'react';
import { History, Home, Palette, Search, TrendingUp } from 'lucide-react';
import { BannerAd } from './components/BannerAd';
import { CarouselView } from './components/CarouselView';
import { CinemaPlayer } from './components/CinemaPlayer';
import { SearchOverlay } from './components/SearchOverlay';
import { ThemeBottomSheet } from './components/ThemeBottomSheet';
import {
  SEED_MOVIES,
  getRestrictedVideoIds,
  isValidFullLengthMovie,
  markVideoRestricted,
  type MovieItem,
} from './data/movies';
import {
  filterMoviesBySeoGenre,
  findSeoGenre,
  getSeoPageMeta,
} from './data/seo';
import { applyPaletteToDocument, resolvePalette, type ThemeMode } from './data/themes';

type NavTab = 'home' | 'trending' | 'history';

const HISTORY_KEY = 'ff_watch_history_v1';
const THEME_MODE_KEY = 'ff_theme_mode_v1';
const THEME_COLOR_KEY = 'ff_theme_color_v1';
const THEME_AMOLED_KEY = 'ff_theme_amoled_v1';

function readStoredHistory(): MovieItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MovieItem[];
    return Array.isArray(parsed) ? parsed.filter((m) => isValidFullLengthMovie(m)) : [];
  } catch {
    return [];
  }
}

function shuffleMoviesList(list: MovieItem[]): MovieItem[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function App() {
  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') {
      return { tab: 'home' as NavTab, genreSlug: '', watchId: '', query: '' };
    }
    const p = window.location.pathname.replace(/\/+$/, '') || '/';
    const sp = new URLSearchParams(window.location.search);
    const q = (sp.get('q') || '').trim();
    const watchMatch = p.match(/^\/watch\/([A-Za-z0-9_-]{6,20})$/);
    const genreMatch = p.match(/^\/movies\/([a-z0-9-]+)$/i);
    const tab: NavTab = p === '/trending' ? 'trending' : p === '/history' ? 'history' : 'home';
    return {
      tab,
      genreSlug: genreMatch && findSeoGenre(genreMatch[1]) ? genreMatch[1].toLowerCase() : '',
      watchId: watchMatch ? watchMatch[1] : '',
      query: q,
    };
  }, []);

  const [movies, setMovies] = useState<MovieItem[]>(() =>
    shuffleMoviesList(SEED_MOVIES.filter(isValidFullLengthMovie))
  );
  const [fullCatalog, setFullCatalog] = useState<MovieItem[]>(() =>
    SEED_MOVIES.filter(isValidFullLengthMovie)
  );
  const [restrictedIds, setRestrictedIds] = useState<Set<string>>(() => getRestrictedVideoIds());
  const [trendingSeed] = useState<number>(() => Math.random());
  const [history, setHistory] = useState<MovieItem[]>(readStoredHistory);
  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [activeGenreSlug, setActiveGenreSlug] = useState<string>(initialRoute.genreSlug);
  const [pendingWatchId, setPendingWatchId] = useState<string>(initialRoute.watchId);
  const [initialSearchQuery] = useState<string>(initialRoute.query);
  const [searchOpen, setSearchOpen] = useState<boolean>(() => Boolean(initialRoute.query));
  const [themeOpen, setThemeOpen] = useState(false);
  const [activeMovie, setActiveMovie] = useState<MovieItem | null>(null);

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_MODE_KEY);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
  });
  const [colorKey, setColorKey] = useState<string>(() => localStorage.getItem(THEME_COLOR_KEY) || 'purple');
  const [amoled, setAmoled] = useState<boolean>(() => localStorage.getItem(THEME_AMOLED_KEY) === 'true');
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const palette = resolvePalette(themeMode, colorKey, amoled, systemDark);
    applyPaletteToDocument(palette);
    localStorage.setItem(THEME_MODE_KEY, themeMode);
    localStorage.setItem(THEME_COLOR_KEY, colorKey);
    localStorage.setItem(THEME_AMOLED_KEY, String(amoled));
  }, [themeMode, colorKey, amoled, systemDark]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/movies?t=${Date.now()}`, { cache: 'no-store' })
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          void fetch('/catalog.json')
            .then((r) => (r.ok ? (r.json() as Promise<MovieItem[]>) : []))
            .then((list) => {
              const valid = Array.isArray(list) ? list.filter(isValidFullLengthMovie) : [];
              if (!cancelled && valid.length > 0) setFullCatalog(valid);
            })
            .catch(() => undefined);
          return (await res.json()) as { movies?: MovieItem[] };
        }
        const catRes = await fetch('/catalog.json', { cache: 'no-store' });
        if (catRes.ok) {
          const list = (await catRes.json()) as MovieItem[];
          const valid = Array.isArray(list) ? list.filter(isValidFullLengthMovie) : [];
          if (valid.length > 0) {
            if (!cancelled) setFullCatalog(valid);
            return { movies: shuffleMoviesList(valid).slice(0, 54) };
          }
        }
        return null;
      })
      .then((data: { movies?: MovieItem[] } | null) => {
        const valid = Array.isArray(data?.movies) ? data.movies.filter(isValidFullLengthMovie) : [];
        if (!cancelled && valid.length > 0) {
          setMovies(valid);
        }
      })
      .catch(async () => {
        try {
          const catRes = await fetch('/catalog.json', { cache: 'no-store' });
          if (catRes.ok) {
            const list = (await catRes.json()) as MovieItem[];
            const valid = Array.isArray(list) ? list.filter(isValidFullLengthMovie) : [];
            if (!cancelled && valid.length > 0) {
              setFullCatalog(valid);
              setMovies(shuffleMoviesList(valid).slice(0, 54));
            }
          }
        } catch {
          // Seed movies already active
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!pendingWatchId) return;
    const match =
      fullCatalog.find((m) => m.videoId === pendingWatchId && !restrictedIds.has(m.videoId)) ||
      movies.find((m) => m.videoId === pendingWatchId && !restrictedIds.has(m.videoId));
    if (match) {
      setActiveMovie(match);
      setPendingWatchId('');
    }
  }, [pendingWatchId, fullCatalog, movies, restrictedIds]);

  const handleOpenMovie = useCallback((movie: MovieItem) => {
    setSearchOpen(false);
    setPendingWatchId('');
    setActiveMovie(movie);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/watch/${encodeURIComponent(movie.videoId)}`);
    }
    setHistory((prev) => {
      const next = [movie, ...prev.filter((m) => m.videoId !== movie.videoId)].slice(0, 40);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Storage quota full
      }
      return next;
    });
  }, []);

  const handleMarkRestricted = useCallback((videoId: string) => {
    if (!videoId) return;
    const nextSet = markVideoRestricted(videoId);
    setRestrictedIds(new Set(nextSet));
    setMovies((prev) => prev.filter((m) => m.videoId !== videoId));
    setFullCatalog((prev) => prev.filter((m) => m.videoId !== videoId));
    setHistory((prev) => {
      if (!prev.some((m) => m.videoId === videoId)) return prev;
      const next = prev.filter((m) => m.videoId !== videoId);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const displayedMovies = useMemo(() => {
    if (activeTab === 'history') {
      return history.filter((m) => isValidFullLengthMovie(m) && !restrictedIds.has(m.videoId));
    }
    if (activeGenreSlug) {
      const genre = findSeoGenre(activeGenreSlug);
      if (genre) {
        const pool = (fullCatalog.length >= movies.length ? fullCatalog : movies).filter(
          (m) => isValidFullLengthMovie(m) && !restrictedIds.has(m.videoId)
        );
        const matched = filterMoviesBySeoGenre(pool, genre);
        if (matched.length > 0) return matched;
      }
    }
    const playableMovies = movies.filter(
      (m) => isValidFullLengthMovie(m) && !restrictedIds.has(m.videoId)
    );
    if (activeTab === 'trending') {
      if (playableMovies.length <= 3) return playableMovies;
      // Deterministically interleave/reverse slice for a distinct Trending carousel
      const pivot = Math.max(1, Math.floor(trendingSeed * playableMovies.length));
      const rotated = [...playableMovies.slice(pivot), ...playableMovies.slice(0, pivot)];
      return rotated.reverse();
    }
    return playableMovies;
  }, [activeGenreSlug, activeTab, fullCatalog, history, movies, restrictedIds, trendingSeed]);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const routePath = activeMovie
      ? `/watch/${activeMovie.videoId}`
      : activeGenreSlug
        ? `/movies/${activeGenreSlug}`
        : activeTab === 'trending'
          ? '/trending'
          : '/';
    const meta = getSeoPageMeta(
      routePath,
      window.location.origin,
      fullCatalog.length > 0 ? fullCatalog : movies
    );

    document.title = meta.title;
    const setMeta = (selector: string, val: string) => {
      const el = document.head.querySelector(selector);
      if (el) el.setAttribute('content', val);
    };
    setMeta('meta[name="description"]', meta.description);
    setMeta('meta[name="keywords"]', meta.keywords);
    setMeta('meta[property="og:type"]', meta.ogType);
    setMeta('meta[property="og:url"]', meta.canonicalUrl);
    setMeta('meta[property="og:title"]', meta.title);
    setMeta('meta[property="og:description"]', meta.description);
    setMeta('meta[property="og:image"]', meta.ogImage);
    setMeta('meta[name="twitter:title"]', meta.title);
    setMeta('meta[name="twitter:description"]', meta.description);
    setMeta('meta[name="twitter:image"]', meta.ogImage);

    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', meta.canonicalUrl);

    document.head.querySelectorAll('script[data-ff-seo="1"]').forEach((n) => n.remove());
    for (const payload of meta.jsonLdPayloads) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-ff-seo', '1');
      script.textContent = JSON.stringify(payload);
      document.head.appendChild(script);
    }
  }, [activeGenreSlug, activeMovie, activeTab, fullCatalog, movies]);

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Home; radiusClass: string }> = [
    { id: 'home', label: 'Home', icon: Home, radiusClass: 'rounded-l-[24px] rounded-r-[10px]' },
    { id: 'trending', label: 'Trending', icon: TrendingUp, radiusClass: 'rounded-[10px]' },
    { id: 'history', label: 'History', icon: History, radiusClass: 'rounded-l-[10px] rounded-r-[24px]' },
  ];

  return (
    <div
      className="min-h-dvh w-full flex flex-col overflow-x-hidden transition-colors duration-200"
      style={{
        backgroundColor: 'var(--ff-bg)',
        color: 'var(--ff-on-surface)',
      }}
    >
      <div className="mx-auto w-full max-w-[1160px] flex flex-col flex-1 min-h-0">
        {/* Header */}
        <header
          className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-2.5 shrink-0"
          style={{
            paddingTop: 'max(16px, env(safe-area-inset-top))',
          }}
        >
          <div className="flex items-center gap-2.5">
            <img
              src="/ic_launcher.png"
              alt="Free flix icon"
              className="h-8 w-8 rounded-[9px] object-cover shrink-0"
            />
            <h1 className="font-display text-[22px] sm:text-[24px] font-bold tracking-tight leading-none">
              Free flix
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setThemeOpen(true)}
            aria-label="Theme and colors"
            className="h-11 w-11 rounded-full flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--ff-surface-container)',
              color: 'var(--ff-primary)',
            }}
          >
            <Palette className="w-5 h-5" />
          </button>
        </header>

        {/* Rounded M3 SearchBar */}
        <div className="px-2 sm:px-6 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="w-full h-[52px] px-4 rounded-[28px] flex items-center gap-3.5 text-left transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--ff-surface-container)',
              border: '1px solid color-mix(in srgb, var(--ff-outline) 26%, transparent)',
            }}
            aria-label="Search movies"
          >
            <Search className="w-5 h-5 shrink-0" style={{ color: 'var(--ff-primary)' }} />
            <span className="text-[15px]" style={{ color: 'var(--ff-on-surface-variant)' }}>
              Search Here
            </span>
          </button>
        </div>

        {/* Banner Ad */}
        <BannerAd />

        {/* Centered 3D VisualEffect Carousel */}
        <main className="flex-1 flex flex-col min-h-0">
          <CarouselView
            movies={displayedMovies}
            tabKey={activeTab}
            emptyMode={activeTab === 'history' ? 'history' : 'feed'}
            onSelectMovie={handleOpenMovie}
          />
        </main>

        {/* Floating Separated Outlined Shadowless MaterialButtonGroup */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-center gap-2 pt-2 px-4 shrink-0"
          style={{
            paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveGenreSlug('');
                  setActiveTab(item.id);
                  if (typeof window !== 'undefined') {
                    window.history.replaceState(
                      null,
                      '',
                      item.id === 'home' ? '/' : `/${item.id}`
                    );
                  }
                }}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`h-[50px] w-[72px] flex items-center justify-center transition-colors cursor-pointer ${item.radiusClass}`}
                style={{
                  backgroundColor: active
                    ? 'var(--ff-primary-container)'
                    : 'var(--ff-surface-container)',
                  color: active
                    ? 'var(--ff-on-primary-container)'
                    : 'var(--ff-on-surface-variant)',
                  border: active
                    ? '1.5px solid var(--ff-primary)'
                    : '1px solid var(--ff-outline)',
                }}
              >
                <Icon className="w-5 h-5" />
              </button>
            );
          })}
        </nav>
      </div>

      <SearchOverlay
        open={searchOpen}
        initialQuery={initialSearchQuery}
        catalog={movies}
        restrictedIds={restrictedIds}
        onClose={() => {
          setSearchOpen(false);
          if (typeof window !== 'undefined' && window.location.search.includes('q=')) {
            window.history.replaceState(null, '', '/');
          }
        }}
        onSelectMovie={handleOpenMovie}
      />

      <ThemeBottomSheet
        open={themeOpen}
        mode={themeMode}
        colorKey={colorKey}
        amoled={amoled}
        onModeChange={setThemeMode}
        onColorChange={setColorKey}
        onAmoledChange={setAmoled}
        onClose={() => setThemeOpen(false)}
      />

      <CinemaPlayer
        movie={activeMovie}
        queue={displayedMovies}
        catalog={fullCatalog}
        restrictedIds={restrictedIds}
        onSelectMovie={handleOpenMovie}
        onMarkRestricted={handleMarkRestricted}
        onClose={() => {
          setActiveMovie(null);
          if (typeof window !== 'undefined') {
            const backPath = activeGenreSlug
              ? `/movies/${activeGenreSlug}`
              : activeTab === 'trending'
                ? '/trending'
                : '/';
            window.history.replaceState(null, '', backPath);
          }
        }}
      />
    </div>
  );
}

export default App;
