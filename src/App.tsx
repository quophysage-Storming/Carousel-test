import { useCallback, useEffect, useMemo, useState } from 'react';
import { History, Home, Palette, Search, TrendingUp } from 'lucide-react';
import { CarouselView } from './components/CarouselView';
import { CinemaPlayer } from './components/CinemaPlayer';
import { SearchOverlay } from './components/SearchOverlay';
import { ThemeBottomSheet } from './components/ThemeBottomSheet';
import { ADSTERRA_DIRECT_URL, SEED_MOVIES, type MovieItem } from './data/movies';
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
    return Array.isArray(parsed) ? parsed.filter((m) => m && m.videoId && m.title) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [movies, setMovies] = useState<MovieItem[]>(SEED_MOVIES);
  const [history, setHistory] = useState<MovieItem[]>(readStoredHistory);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [activeMovie, setActiveMovie] = useState<MovieItem | null>(null);
  const [adRefreshTick, setAdRefreshTick] = useState(0);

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
    fetch('/api/movies')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { movies?: MovieItem[] } | null) => {
        if (!cancelled && data?.movies && data.movies.length > 0) {
          setMovies(data.movies);
        }
      })
      .catch(() => {
        // Seed movies already active
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Foreground Adsterra banner refresh every 45 seconds when visible and idle
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible' && !searchOpen && !activeMovie) {
        setAdRefreshTick((n) => n + 1);
      }
    }, 45_000);
    return () => window.clearInterval(interval);
  }, [searchOpen, activeMovie]);

  const handleOpenMovie = useCallback((movie: MovieItem) => {
    setSearchOpen(false);
    setActiveMovie(movie);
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

  const displayedMovies = useMemo(() => {
    if (activeTab === 'history') return history;
    if (activeTab === 'trending') {
      if (movies.length <= 3) return movies;
      return [...movies.slice(3), ...movies.slice(0, 3)];
    }
    return movies;
  }, [activeTab, history, movies]);

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Home; radiusClass: string }> = [
    { id: 'home', label: 'Home', icon: Home, radiusClass: 'rounded-l-[24px] rounded-r-[10px]' },
    { id: 'trending', label: 'Trending', icon: TrendingUp, radiusClass: 'rounded-[10px]' },
    { id: 'history', label: 'History', icon: History, radiusClass: 'rounded-l-[10px] rounded-r-[24px]' },
  ];

  return (
    <div
      className="h-dvh w-full flex flex-col overflow-hidden transition-colors duration-200"
      style={{
        backgroundColor: 'var(--ff-bg)',
        color: 'var(--ff-on-surface)',
      }}
    >
      <div className="mx-auto w-full max-w-[1040px] flex flex-col flex-1 min-h-0">
        {/* Header */}
        <header className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <img
              src="/app-icon.png"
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

        {/* Adsterra Direct Link Banner */}
        <div className="px-2 sm:px-6 mt-2 shrink-0">
          <div
            className="relative h-[74px] sm:h-[84px] w-full rounded-[18px] overflow-hidden border"
            style={{
              backgroundColor: 'var(--ff-surface-container)',
              borderColor: 'color-mix(in srgb, var(--ff-outline) 28%, transparent)',
            }}
          >
            <div className="absolute inset-0 flex items-center justify-between px-4 pointer-events-none">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/app-icon.png"
                  alt=""
                  className="h-10 w-10 rounded-xl object-cover shrink-0 opacity-90"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold truncate">Free flix Partner</p>
                  <p className="text-xs truncate" style={{ color: 'var(--ff-on-surface-variant)' }}>
                    Tap to view sponsored offer
                  </p>
                </div>
              </div>
            </div>

            <iframe
              key={adRefreshTick}
              src={`${ADSTERRA_DIRECT_URL}${ADSTERRA_DIRECT_URL.includes('?') ? '&' : '?'}r=${adRefreshTick}`}
              title="Sponsored advertisement"
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-popups"
              className="relative z-[1] h-full w-full border-0 pointer-events-none"
            />

            <a
              href={ADSTERRA_DIRECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open advertisement in new tab"
              className="absolute inset-0 z-[2] block"
            />

            <span
              className="absolute top-1.5 right-2 z-[3] px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-black/55 text-white pointer-events-none"
            >
              Ad
            </span>
          </div>
        </div>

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
          className="flex items-center justify-center gap-2 pb-5 pt-2 px-4 shrink-0"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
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
        catalog={movies}
        onClose={() => setSearchOpen(false)}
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

      <CinemaPlayer movie={activeMovie} onClose={() => setActiveMovie(null)} />
    </div>
  );
}

export default App;
