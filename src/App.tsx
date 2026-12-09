import { useCallback, useEffect, useMemo, useState } from 'react';
import { History, Home, Palette, Search, TrendingUp } from 'lucide-react';
import { BannerAd } from './components/BannerAd';
import { CarouselView } from './components/CarouselView';
import { CinemaPlayer } from './components/CinemaPlayer';
import { SearchOverlay } from './components/SearchOverlay';
import { ThemeBottomSheet } from './components/ThemeBottomSheet';
import { SEED_MOVIES, type MovieItem } from './data/movies';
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

function shuffleMoviesList(list: MovieItem[]): MovieItem[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function App() {
  const [movies, setMovies] = useState<MovieItem[]>(() => shuffleMoviesList(SEED_MOVIES));
  const [trendingSeed] = useState<number>(() => Math.random());
  const [history, setHistory] = useState<MovieItem[]>(readStoredHistory);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchOpen, setSearchOpen] = useState(false);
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
          return (await res.json()) as { movies?: MovieItem[] };
        }
        const catRes = await fetch('/catalog.json', { cache: 'no-store' });
        if (catRes.ok) {
          const list = (await catRes.json()) as MovieItem[];
          if (Array.isArray(list) && list.length > 0) {
            return { movies: shuffleMoviesList(list).slice(0, 54) };
          }
        }
        return null;
      })
      .then((data: { movies?: MovieItem[] } | null) => {
        if (!cancelled && data?.movies && data.movies.length > 0) {
          setMovies(data.movies);
        }
      })
      .catch(async () => {
        try {
          const catRes = await fetch('/catalog.json', { cache: 'no-store' });
          if (catRes.ok) {
            const list = (await catRes.json()) as MovieItem[];
            if (!cancelled && Array.isArray(list) && list.length > 0) {
              setMovies(shuffleMoviesList(list).slice(0, 54));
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
      // Deterministically interleave/reverse slice for a distinct Trending carousel
      const pivot = Math.max(1, Math.floor(trendingSeed * movies.length));
      const rotated = [...movies.slice(pivot), ...movies.slice(0, pivot)];
      return rotated.reverse();
    }
    return movies;
  }, [activeTab, history, movies, trendingSeed]);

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
