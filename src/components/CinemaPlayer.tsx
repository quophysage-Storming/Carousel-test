import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Settings,
  Subtitles,
} from 'lucide-react';
import { getThumbnailUrl, type MovieItem } from '../data/movies';

interface CinemaPlayerProps {
  movie: MovieItem | null;
  onClose: () => void;
}

interface YTPlayerInstance {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById?: (opts: {
    videoId: string;
    startSeconds?: number;
    suggestedQuality?: string;
  }) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  setPlaybackQuality: (q: string) => void;
  setPlaybackQualityRange?: (minQ: string, maxQ: string) => void;
  getPlaybackQuality: () => string;
  getAvailableQualityLevels?: () => string[];
  loadModule?: (mod: string) => void;
  unloadModule?: (mod: string) => void;
  setOption?: (mod: string, option: string, value: unknown) => void;
  getOption?: (mod: string, option: string) => unknown;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          width?: string | number;
          height?: string | number;
          videoId: string;
          host?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
            onApiChange?: (e: { target: YTPlayerInstance }) => void;
            onPlaybackQualityChange?: (e: { data: string; target: YTPlayerInstance }) => void;
            onError?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const QUALITY_OPTIONS = [
  { id: 'default', label: 'Auto' },
  { id: 'hd1080', label: '1080p' },
  { id: 'hd720', label: '720p' },
  { id: 'large', label: '480p' },
  { id: 'medium', label: '360p' },
  { id: 'small', label: '240p' },
];

const CAPTION_SIZES = [
  { id: -1, label: 'Small' },
  { id: 0, label: 'Normal' },
  { id: 1, label: 'Large' },
  { id: 2, label: 'Extra Large' },
];

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const s = Math.floor(totalSeconds);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function escapeRegExp(val: string): string {
  return val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sanitizePlayerTitle(title: string, channelName: string, channelHandle: string): string {
  let clean = title;
  if (channelName) {
    const escapedName = escapeRegExp(channelName.trim());
    clean = clean
      .replace(new RegExp(`\\s*[|\\-–—•]+\\s*${escapedName}\\s*$`, 'i'), '')
      .replace(new RegExp(`^\\s*${escapedName}\\s*[|\\-–—•:]+\\s*`, 'i'), '')
      .replace(new RegExp(`\\s*\\(${escapedName}\\)\\s*$`, 'i'), '');
  }
  if (channelHandle) {
    const escapedHandle = escapeRegExp(channelHandle.trim());
    clean = clean.replace(new RegExp(escapedHandle, 'ig'), '');
  }
  return clean.trim() || 'Now Playing';
}

let ytApiPromise: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = () => {
      ytApiPromise = null;
      reject(new Error('Failed to load video player'));
    };
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

export function CinemaPlayer({ movie, onClose }: CinemaPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const shieldFadeTimerRef = useRef<number | null>(null);
  const isScrubbingRef = useRef(false);
  const activeMenuRef = useRef<'none' | 'quality' | 'captions'>('none');
  const resumeTimeRef = useRef(0);
  const qualityRef = useRef('default');
  const captionsRef = useRef(false);
  const captionSizeRef = useRef(0);
  const bootedWithCaptionsRef = useRef(false);

  const [controlsVisible, setControlsVisible] = useState(true);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerState, setPlayerState] = useState<number>(-1);
  const [startupShield, setStartupShield] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [quality, setQuality] = useState('default');
  const [availableLevels, setAvailableLevels] = useState<string[]>([]);
  const [activeActualQuality, setActiveActualQuality] = useState('');
  const [captionsOn, setCaptionsOn] = useState(false);
  const [captionSize, setCaptionSize] = useState(0);
  const [activeMenu, setActiveMenu] = useState<'none' | 'quality' | 'captions'>('none');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLandscape, setIsLandscape] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : false
  );
  const [embedError, setEmbedError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);
  const [posterMode, setPosterMode] = useState<'hq' | 'mq' | 'gradient'>('hq');

  activeMenuRef.current = activeMenu;
  qualityRef.current = quality;
  captionsRef.current = captionsOn;
  captionSizeRef.current = captionSize;

  const activateEnglishCaptions = useCallback((p: YTPlayerInstance | null, sizeVal: number): boolean => {
    if (!p) return false;
    try {
      p.loadModule?.('captions');
      const tracklist = p.getOption?.('captions', 'tracklist') as
        | Array<{ languageCode?: string; displayName?: string; languageName?: string }>
        | undefined;
      let targetCode = 'en';
      if (Array.isArray(tracklist) && tracklist.length > 0) {
        const eng =
          tracklist.find((t) => {
            const code = (t?.languageCode || '').toLowerCase();
            const name = (t?.displayName || t?.languageName || '').toLowerCase();
            return code === 'en' || code.startsWith('en-') || code.startsWith('en_') || code === 'a.en' || name.includes('english');
          }) || tracklist[0];
        if (eng?.languageCode) targetCode = eng.languageCode;
      }
      p.setOption?.('captions', 'track', { languageCode: targetCode });
      p.setOption?.('captions', 'fontSize', sizeVal);
      return Array.isArray(tracklist) && tracklist.length > 0;
    } catch {
      return false;
    }
  }, []);

  const syncQualityLevels = useCallback((p: YTPlayerInstance | null) => {
    if (!p) return;
    try {
      const lvls = p.getAvailableQualityLevels?.();
      if (Array.isArray(lvls) && lvls.length > 0) {
        const cleaned = lvls.filter((l) => l && l !== 'auto' && l !== 'default');
        if (cleaned.length > 0) setAvailableLevels(cleaned);
      }
      const curQ = p.getPlaybackQuality?.();
      if (curQ && curQ !== 'unknown') setActiveActualQuality(curQ);
    } catch {
      // Ignore
    }
  }, []);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    hideTimerRef.current = window.setTimeout(() => {
      if (activeMenuRef.current === 'none') {
        setControlsVisible(false);
      }
    }, 3500);
  }, []);

  const exitFullscreenSafe = useCallback(async () => {
    try {
      const orient = screen.orientation as unknown as { unlock?: () => void };
      orient?.unlock?.();
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen exit failures
    }
  }, []);

  const handleClose = useCallback(() => {
    void exitFullscreenSafe();
    onClose();
  }, [exitFullscreenSafe, onClose]);

  // Keep refs for lifecycle safety so opening menus or toggling UI NEVER re-initializes the player
  const scheduleHideRef = useRef(scheduleHide);
  scheduleHideRef.current = scheduleHide;
  const exitFullscreenRef = useRef(exitFullscreenSafe);
  exitFullscreenRef.current = exitFullscreenSafe;
  const activateCaptionsRef = useRef(activateEnglishCaptions);
  activateCaptionsRef.current = activateEnglishCaptions;
  const syncQualityRef = useRef(syncQualityLevels);
  syncQualityRef.current = syncQualityLevels;

  const movieId = movie?.videoId || '';

  // Reset player settings only when opening a different movie
  useEffect(() => {
    resumeTimeRef.current = 0;
    qualityRef.current = 'default';
    captionsRef.current = false;
    captionSizeRef.current = 0;
    bootedWithCaptionsRef.current = false;
    setQuality('default');
    setAvailableLevels([]);
    setActiveActualQuality('');
    setCaptionsOn(false);
    setCaptionSize(0);
    setCurrentTime(0);
    setDuration(0);
    setActiveMenu('none');
    setPosterMode('hq');
  }, [movieId]);

  useEffect(() => {
    if (!movieId) return;
    let cancelled = false;
    setPlayerReady(false);
    setPlayerState(-1);
    setStartupShield(true);
    setControlsVisible(true);
    setEmbedError(null);
    const initialStart = Math.max(0, Math.floor(resumeTimeRef.current));
    const initialCc = captionsRef.current ? 1 : 0;
    const initialVq = qualityRef.current;
    bootedWithCaptionsRef.current = Boolean(initialCc);

    void loadYouTubeApi()
      .then(() => {
        if (cancelled || !stageRef.current || !window.YT?.Player) return;
        stageRef.current.innerHTML = '';
        const mountEl = document.createElement('div');
        mountEl.className = 'w-full h-full';
        stageRef.current.appendChild(mountEl);

        const playerVars: Record<string, string | number> = {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          cc_load_policy: initialCc,
          cc_lang_pref: 'en',
          hl: 'en',
          enablejsapi: 1,
          origin: window.location.origin,
        };
        if (initialStart > 0) playerVars.start = initialStart;
        if (initialVq !== 'default') playerVars.vq = initialVq;

        playerRef.current = new window.YT.Player(mountEl, {
          width: '100%',
          height: '100%',
          videoId: movieId,
          host: 'https://www.youtube-nocookie.com',
          playerVars,
          events: {
            onReady: (e) => {
              if (cancelled) return;
              setPlayerReady(true);
              const d = e.target.getDuration();
              if (Number.isFinite(d) && d > 0) setDuration(d);
              const iframe = stageRef.current?.querySelector('iframe');
              if (iframe) {
                iframe.setAttribute(
                  'allow',
                  'autoplay; fullscreen; encrypted-media; picture-in-picture'
                );
                iframe.style.width = '100%';
                iframe.style.height = '100%';
                iframe.style.border = '0';
                iframe.style.pointerEvents = 'none';
              }
              if (qualityRef.current !== 'default') {
                try {
                  e.target.setPlaybackQualityRange?.(qualityRef.current, qualityRef.current);
                  e.target.setPlaybackQuality(qualityRef.current);
                } catch {
                  // Ignore
                }
              }
              if (captionsRef.current) {
                activateCaptionsRef.current(e.target, captionSizeRef.current);
              }
              syncQualityRef.current(e.target);
              try {
                e.target.playVideo();
              } catch {
                // Autoplay blocked by browser; user tap on Play will start playback cleanly
              }
            },
            onApiChange: (e) => {
              if (cancelled) return;
              if (captionsRef.current) {
                activateCaptionsRef.current(e.target, captionSizeRef.current);
              } else {
                try {
                  e.target.unloadModule?.('captions');
                } catch {
                  // Ignore
                }
              }
              syncQualityRef.current(e.target);
            },
            onPlaybackQualityChange: (e) => {
              if (cancelled) return;
              if (e?.data) setActiveActualQuality(e.data);
              syncQualityRef.current(e.target);
            },
            onStateChange: (e) => {
              if (cancelled) return;
              setPlayerReady(true);
              setPlayerState(e.data);
              const d = e.target.getDuration();
              if (Number.isFinite(d) && d > 0) setDuration(d);
              syncQualityRef.current(e.target);

              if (e.data === 1) {
                if (qualityRef.current !== 'default') {
                  try {
                    e.target.setPlaybackQualityRange?.(qualityRef.current, qualityRef.current);
                    e.target.setPlaybackQuality(qualityRef.current);
                  } catch {
                    // Ignore
                  }
                }
                if (captionsRef.current) {
                  activateCaptionsRef.current(e.target, captionSizeRef.current);
                  window.setTimeout(() => {
                    if (!cancelled && captionsRef.current) {
                      activateCaptionsRef.current(playerRef.current, captionSizeRef.current);
                    }
                  }, 350);
                }
                if (shieldFadeTimerRef.current) window.clearTimeout(shieldFadeTimerRef.current);
                shieldFadeTimerRef.current = window.setTimeout(() => {
                  if (!cancelled) setStartupShield(false);
                }, 650);
                scheduleHideRef.current();
              } else {
                if (shieldFadeTimerRef.current) window.clearTimeout(shieldFadeTimerRef.current);
                setStartupShield(true);
                if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
                setControlsVisible(true);
              }
            },
            onError: (e) => {
              if (cancelled) return;
              setPlayerReady(true);
              const code = e?.data;
              if (code === 101 || code === 150) {
                setEmbedError('This title cannot be streamed in embedded mode.');
              } else if (code === 100) {
                setEmbedError('This movie is unavailable right now.');
              } else {
                setEmbedError('Unable to load playback right now. Please tap Retry.');
              }
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setPlayerReady(true);
          setEmbedError('Could not initialize the video player. Please check your connection.');
        }
      });

    const readyFallbackTimer = window.setTimeout(() => {
      if (!cancelled) setPlayerReady(true);
    }, 4000);

    const interval = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || isScrubbingRef.current) return;
      try {
        const cur = p.getCurrentTime();
        const dur = p.getDuration();
        if (Number.isFinite(cur)) {
          setCurrentTime(cur);
          resumeTimeRef.current = cur;
        }
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // Player initializing
      }
    }, 500);

    return () => {
      cancelled = true;
      window.clearTimeout(readyFallbackTimer);
      window.clearInterval(interval);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      if (shieldFadeTimerRef.current) window.clearTimeout(shieldFadeTimerRef.current);
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, [movieId, retrySeed]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setIsLandscape(window.innerWidth > window.innerHeight);
    };
    const onResize = () => {
      setIsLandscape(window.innerWidth > window.innerHeight);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const isPlaying = playerState === 1;
  // Show spinner ONLY during actual buffering (3) or initial API boot before onReady
  const isBuffering = !embedError && (playerState === 3 || !playerReady);
  // Keep YouTube paused/unstarted/ended UI and brief startup title card completely hidden behind Cinema Cover Shield
  const hideYouTubeOverlay = Boolean(embedError) || playerState !== 1 || startupShield;

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p || embedError) return;
    if (playerState === 1) {
      p.pauseVideo();
      setControlsVisible(true);
    } else {
      p.playVideo();
      scheduleHide();
    }
  }, [embedError, playerState, scheduleHide]);

  const seekBy = useCallback(
    (delta: number) => {
      const p = playerRef.current;
      if (!p || embedError) return;
      const cur = p.getCurrentTime() || currentTime || 0;
      const maxD = duration > 0 ? duration : 99999;
      const target = Math.max(0, Math.min(maxD, cur + delta));
      p.seekTo(target, true);
      setCurrentTime(target);
      scheduleHide();
    },
    [currentTime, duration, embedError, scheduleHide]
  );

  const toggleRotateFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
        await orient?.lock?.('landscape').catch(() => undefined);
      } else {
        await exitFullscreenSafe();
      }
    } catch {
      // Orientation lock or fullscreen not permitted on some mobile webviews
    }
    scheduleHide();
  }, [exitFullscreenSafe, scheduleHide]);

  useEffect(() => {
    if (!movie) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeMenu !== 'none') {
          setActiveMenu('none');
        } else {
          handleClose();
        }
      } else if (e.key === ' ' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekBy(-10);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekBy(10);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        void toggleRotateFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [movie, activeMenu, handleClose, togglePlay, seekBy, toggleRotateFullscreen]);

  const displayTitle = useMemo(
    () => (movie ? sanitizePlayerTitle(movie.title, movie.channelName, movie.channelHandle) : ''),
    [movie]
  );

  const visibleQualityOptions = useMemo(() => {
    if (availableLevels.length === 0) return QUALITY_OPTIONS;
    const availSet = new Set(availableLevels);
    const filtered = QUALITY_OPTIONS.filter((opt) => opt.id === 'default' || availSet.has(opt.id));
    return filtered.length > 1 ? filtered : QUALITY_OPTIONS;
  }, [availableLevels]);

  if (!movie) return null;

  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const overlayShown = controlsVisible || activeMenu !== 'none' || !isPlaying || Boolean(embedError);

  const applyQuality = (qId: string) => {
    setQuality(qId);
    qualityRef.current = qId;
    const p = playerRef.current;
    if (p) {
      try {
        const cur = Math.max(0, Math.floor(p.getCurrentTime?.() || currentTime || 0));
        resumeTimeRef.current = cur;
        p.setPlaybackQualityRange?.(qId, qId);
        p.setPlaybackQuality(qId);
        if (p.loadVideoById) {
          p.loadVideoById({
            videoId: movieId,
            startSeconds: cur,
            suggestedQuality: qId,
          });
        } else {
          setRetrySeed((n) => n + 1);
        }
      } catch {
        setRetrySeed((n) => n + 1);
      }
    }
    setActiveMenu('none');
    scheduleHide();
  };

  const applyCaptions = (enabled: boolean, sizeVal = captionSize) => {
    setCaptionsOn(enabled);
    setCaptionSize(sizeVal);
    captionsRef.current = enabled;
    captionSizeRef.current = sizeVal;
    const p = playerRef.current;
    if (p) {
      try {
        if (enabled) {
          const hadTracks = activateEnglishCaptions(p, sizeVal);
          if (!hadTracks && !bootedWithCaptionsRef.current) {
            // Re-init seamlessly at current timestamp with cc_load_policy=1 & cc_lang_pref=en
            const cur = Math.max(0, Math.floor(p.getCurrentTime?.() || currentTime || 0));
            resumeTimeRef.current = cur;
            setStartupShield(true);
            setRetrySeed((n) => n + 1);
          } else {
            window.setTimeout(() => {
              activateEnglishCaptions(playerRef.current, sizeVal);
            }, 300);
          }
        } else {
          p.setOption?.('captions', 'track', {});
          p.unloadModule?.('captions');
        }
      } catch {
        // Ignore
      }
    }
    scheduleHide();
  };

  const handleStageTap = () => {
    if (activeMenu !== 'none') {
      setActiveMenu('none');
      return;
    }
    if (!isPlaying) {
      setControlsVisible(true);
      return;
    }
    if (controlsVisible) {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      setControlsVisible(false);
    } else {
      scheduleHide();
    }
  };

  const activeQualityLabel =
    quality === 'default'
      ? activeActualQuality
        ? `Auto (${QUALITY_OPTIONS.find((q) => q.id === activeActualQuality)?.label || activeActualQuality})`
        : 'Auto'
      : QUALITY_OPTIONS.find((q) => q.id === quality)?.label || 'Auto';

  const fullBleedLandscape = isLandscape || isFullscreen;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[2147483020] bg-black text-white select-none overflow-hidden flex items-center justify-center"
      onPointerMove={(e) => {
        // Only reset hide timer on mouse hover when controls are already visible (prevents mobile touch mousemove/click conflict)
        if (e.pointerType === 'mouse' && controlsVisible && isPlaying) {
          scheduleHide();
        }
      }}
      onClick={handleStageTap}
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${displayTitle}`}
    >
      {/* Full-bleed edge-to-edge cinema canvas in landscape (no black bars) and crisp 16:9 in portrait, cropping all YT chrome */}
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-hidden">
        <div
          className="relative overflow-hidden bg-black shrink-0"
          style={
            fullBleedLandscape
              ? {
                  width: 'max(100vw, calc(100dvh * 16 / 9))',
                  height: 'max(100dvh, calc(100vw * 9 / 16))',
                }
              : {
                  width: '100%',
                  maxHeight: '100%',
                  aspectRatio: '16 / 9',
                }
          }
        >
          <div
            ref={stageRef}
            className="absolute -left-[2.5%] w-[105%] -top-[58px] h-[calc(100%+98px)] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0 pointer-events-none"
          />
        </div>
      </div>

      {/* Cinema Poster + Cover Shield hides YouTube unstarted/paused/ended overlays and channel cards */}
      <div
        className="absolute inset-0 transition-opacity duration-200 pointer-events-none flex items-center justify-center bg-black"
        style={{ opacity: hideYouTubeOverlay ? 1 : 0 }}
      >
        {posterMode !== 'gradient' ? (
          <img
            src={getThumbnailUrl(movie.videoId, posterMode)}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setPosterMode((prev) => (prev === 'hq' ? 'mq' : 'gradient'))}
            className="w-full h-full object-contain opacity-35 blur-[2px]"
          />
        ) : (
          <div
            className="w-full h-full opacity-30"
            style={{ background: `linear-gradient(135deg, ${movie.startColor}, ${movie.endColor})` }}
          />
        )}
        <div className="absolute inset-0 bg-black/55" />
      </div>

      {/* Error Recovery Overlay */}
      {embedError && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center bg-black/85"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="h-14 w-14 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}
          >
            <AlertCircle className="w-7 h-7 text-white" />
          </div>
          <h3 className="font-display text-lg font-bold max-w-md">{embedError}</h3>
          <p className="mt-1.5 text-sm text-white/75 max-w-md line-clamp-2">{displayTitle}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-full text-sm font-semibold bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
            >
              Back to Movies
            </button>
            <button
              type="button"
              onClick={() => setRetrySeed((n) => n + 1)}
              className="px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--ff-primary-container)',
                color: 'var(--ff-on-primary-container)',
              }}
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* ExoPlayer-Style Responsive Controls Overlay */}
      <div
        className="absolute inset-0 z-20 flex flex-col justify-between transition-opacity duration-200"
        style={{
          opacity: overlayShown ? 1 : 0,
          pointerEvents: overlayShown ? 'auto' : 'none',
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.18) 24%, rgba(0,0,0,0.18) 72%, rgba(0,0,0,0.88) 100%)',
          paddingTop: 'max(12px, env(safe-area-inset-top))',
          paddingBottom: 'max(14px, env(safe-area-inset-bottom))',
          paddingLeft: 'max(12px, env(safe-area-inset-left))',
          paddingRight: 'max(12px, env(safe-area-inset-right))',
        }}
      >
        {/* Top Bar (No Channel Name Shown) */}
        <div
          className="flex items-center gap-2 sm:gap-3 px-1 sm:px-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Back to movies"
            className="h-11 w-11 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0"
            style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff' }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h2 className="flex-1 min-w-0 font-display text-[15px] sm:text-lg font-semibold truncate text-white">
            {displayTitle}
          </h2>

          {!embedError && (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveMenu((m) => (m === 'captions' ? 'none' : 'captions'))}
                aria-label="Captions settings"
                className="h-10 px-2.5 sm:px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                style={{
                  backgroundColor: captionsOn ? 'var(--ff-primary-container)' : 'rgba(255,255,255,0.16)',
                  color: captionsOn ? 'var(--ff-on-primary-container)' : '#ffffff',
                }}
              >
                <Subtitles className="w-4 h-4" />
                <span>CC</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMenu((m) => (m === 'quality' ? 'none' : 'quality'))}
                aria-label="Video quality settings"
                className="h-10 px-2.5 sm:px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff' }}
              >
                <Settings className="w-4 h-4" />
                <span className="hidden min-[360px]:inline">
                  {activeQualityLabel}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Center Transport Controls */}
        {!embedError ? (
          <div
            className="flex items-center justify-center gap-6 sm:gap-12 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="Rewind 10 seconds"
              className="h-12 w-12 sm:h-14 sm:w-14 rounded-full flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.18)', color: '#ffffff' }}
            >
              <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] font-bold leading-none mt-0.5">10</span>
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
              style={{
                backgroundColor: 'var(--ff-primary-container)',
                color: 'var(--ff-on-primary-container)',
              }}
            >
              {isBuffering ? (
                <span
                  className="h-7 w-7 rounded-full border-[3px] animate-spin"
                  style={{
                    borderColor: 'color-mix(in srgb, currentColor 28%, transparent)',
                    borderTopColor: 'currentColor',
                  }}
                />
              ) : isPlaying ? (
                <Pause className="w-7 h-7 sm:w-8 sm:h-8 fill-current" />
              ) : (
                <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => seekBy(10)}
              aria-label="Forward 10 seconds"
              className="h-12 w-12 sm:h-14 sm:w-14 rounded-full flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.18)', color: '#ffffff' }}
            >
              <RotateCw className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] font-bold leading-none mt-0.5">10</span>
            </button>
          </div>
        ) : (
          <div />
        )}

        {/* Bottom Scrubber & Single Rotate / Fullscreen Button */}
        <div
          className="px-2 sm:px-4 flex items-center gap-2.5 sm:gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-xs font-semibold tabular-nums min-w-[42px] text-right text-white">
            {formatTime(currentTime)}
          </span>

          <div className="relative flex-1 flex items-center h-8">
            <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden pointer-events-none">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: 'var(--ff-primary-container)',
                }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(1, duration)}
              value={Math.min(currentTime, Math.max(1, duration))}
              disabled={Boolean(embedError)}
              onPointerDown={() => {
                isScrubbingRef.current = true;
              }}
              onPointerUp={() => {
                isScrubbingRef.current = false;
              }}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCurrentTime(val);
                playerRef.current?.seekTo(val, true);
                scheduleHide();
              }}
              aria-label="Seek timeline"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
            />
          </div>

          <span className="text-xs font-semibold tabular-nums min-w-[42px] text-white/85">
            {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={toggleRotateFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Rotate and fullscreen'}
            className="h-10 w-10 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0"
            style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff' }}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Quality Selector Modal */}
      {activeMenu === 'quality' && (
        <div
          className="absolute top-16 right-3 sm:right-5 z-40 w-52 max-h-[70dvh] overflow-y-auto rounded-2xl p-2 shadow-2xl border border-white/15"
          style={{ backgroundColor: 'rgba(18, 20, 28, 0.96)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-3 py-1.5 text-xs font-semibold text-white/60">Video Quality</p>
          {visibleQualityOptions.map((opt) => {
            const isSelected = quality === opt.id;
            const label =
              opt.id === 'default' && activeActualQuality
                ? `Auto (${QUALITY_OPTIONS.find((q) => q.id === activeActualQuality)?.label || activeActualQuality})`
                : opt.label;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => applyQuality(opt.id)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/10 cursor-pointer"
                style={{
                  color: isSelected ? 'var(--ff-primary-container)' : '#ffffff',
                }}
              >
                <span>{label}</span>
                {isSelected && <span className="h-2 w-2 rounded-full bg-current" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Captions Selector Modal */}
      {activeMenu === 'captions' && (
        <div
          className="absolute top-16 right-3 sm:right-5 z-40 w-60 max-h-[70dvh] overflow-y-auto rounded-2xl p-3 shadow-2xl border border-white/15"
          style={{ backgroundColor: 'rgba(18, 20, 28, 0.96)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-1 pb-2 text-xs font-semibold text-white/60">Captions (English)</p>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            <button
              type="button"
              onClick={() => applyCaptions(false)}
              className="py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: !captionsOn ? 'var(--ff-primary-container)' : 'rgba(255,255,255,0.1)',
                color: !captionsOn ? 'var(--ff-on-primary-container)' : '#ffffff',
              }}
            >
              Off
            </button>
            <button
              type="button"
              onClick={() => applyCaptions(true)}
              className="py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: captionsOn ? 'var(--ff-primary-container)' : 'rgba(255,255,255,0.1)',
                color: captionsOn ? 'var(--ff-on-primary-container)' : '#ffffff',
              }}
            >
              On (English)
            </button>
          </div>

          <p className="px-1 pb-1.5 text-xs font-semibold text-white/60">Caption Size</p>
          <div className="space-y-1">
            {CAPTION_SIZES.map((sz) => (
              <button
                key={sz.id}
                type="button"
                onClick={() => applyCaptions(true, sz.id)}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-white/10 cursor-pointer"
                style={{
                  color: captionsOn && captionSize === sz.id ? 'var(--ff-primary-container)' : '#ffffff',
                }}
              >
                <span>{sz.label}</span>
                {captionsOn && captionSize === sz.id && (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
