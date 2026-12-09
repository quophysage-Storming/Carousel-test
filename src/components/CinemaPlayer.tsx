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
import {
  getThumbnailUrl,
  isValidFullLengthMovie,
  type MovieItem,
} from '../data/movies';

interface CinemaPlayerProps {
  movie: MovieItem | null;
  queue?: MovieItem[];
  catalog?: MovieItem[];
  restrictedIds?: Set<string>;
  onSelectMovie?: (movie: MovieItem) => void;
  onMarkRestricted?: (videoId: string) => void;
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
  setPlaybackQualityRange?: (minQuality: string, maxQuality: string) => void;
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
          host?: string;
          width?: string | number;
          height?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
            onPlaybackQualityChange?: (e: { data: string; target: YTPlayerInstance }) => void;
            onApiChange?: (e: { target: YTPlayerInstance }) => void;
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

function pickEnglishTrack(
  tracklist: Array<{ languageCode?: string; languageName?: string; kind?: string }>
): { languageCode: string } | null {
  if (!Array.isArray(tracklist) || tracklist.length === 0) return null;
  const exactEn = tracklist.find((t) => t.languageCode?.toLowerCase() === 'en' && t.kind !== 'asr');
  if (exactEn?.languageCode) return { languageCode: exactEn.languageCode };
  const anyEn = tracklist.find((t) => t.languageCode?.toLowerCase().startsWith('en'));
  if (anyEn?.languageCode) return { languageCode: anyEn.languageCode };
  const firstCode = tracklist[0]?.languageCode;
  return firstCode ? { languageCode: firstCode } : null;
}

function applyCaptionsToPlayer(
  p: YTPlayerInstance | null,
  enabled: boolean,
  sizeVal: number
): boolean {
  if (!p) return false;
  try {
    if (enabled) {
      p.loadModule?.('captions');
      p.setOption?.('captions', 'fontSize', sizeVal);
      const tracklist = p.getOption?.('captions', 'tracklist') as
        | Array<{ languageCode?: string; languageName?: string; kind?: string }>
        | undefined;
      const track = pickEnglishTrack(tracklist || []) || { languageCode: 'en' };
      p.setOption?.('captions', 'track', track);
      p.setOption?.('captions', 'reload', true);
      return Array.isArray(tracklist) && tracklist.length > 0;
    }
    p.setOption?.('captions', 'track', {});
    p.unloadModule?.('captions');
    return true;
  } catch {
    return false;
  }
}

function applyQualityToPlayer(p: YTPlayerInstance | null, qId: string) {
  if (!p) return;
  try {
    if (qId !== 'default') {
      p.setPlaybackQualityRange?.(qId, qId);
    } else {
      p.setPlaybackQualityRange?.('tiny', 'highres');
    }
    p.setPlaybackQuality(qId);
  } catch {
    // Ignore player quality errors
  }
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

export function CinemaPlayer({
  movie,
  queue = [],
  catalog = [],
  restrictedIds,
  onSelectMovie,
  onMarkRestricted,
  onClose,
}: CinemaPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const startupShieldTimerRef = useRef<number | null>(null);
  const isScrubbingRef = useRef(false);
  const activeMenuRef = useRef<'none' | 'quality' | 'captions'>('none');
  const prevMovieIdRef = useRef<string>('');
  const resumeAtRef = useRef<number>(0);
  const nocookieTriedForIdRef = useRef<Set<string>>(new Set());
  const failedInSessionRef = useRef<Set<string>>(new Set());
  const autoSkipCountRef = useRef(0);

  const [controlsVisible, setControlsVisible] = useState(true);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerState, setPlayerState] = useState<number>(-1);
  const [startupShield, setStartupShield] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [quality, setQuality] = useState('default');
  const [captionsOn, setCaptionsOn] = useState(false);
  const [captionSize, setCaptionSize] = useState(0);
  const [activeMenu, setActiveMenu] = useState<'none' | 'quality' | 'captions'>('none');
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const [isLandscape, setIsLandscape] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : false
  );
  const [hostMode, setHostMode] = useState<'standard' | 'nocookie'>('standard');
  const [embedError, setEmbedError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);
  const [posterMode, setPosterMode] = useState<'hq' | 'mq' | 'gradient'>('hq');

  const qualityRef = useRef(quality);
  qualityRef.current = quality;
  const captionsOnRef = useRef(captionsOn);
  captionsOnRef.current = captionsOn;
  const captionSizeRef = useRef(captionSize);
  captionSizeRef.current = captionSize;
  activeMenuRef.current = activeMenu;
  const hostModeRef = useRef(hostMode);
  hostModeRef.current = hostMode;
  const queueRef = useRef(queue);
  queueRef.current = queue;
  const catalogRef = useRef(catalog);
  catalogRef.current = catalog;
  const restrictedIdsRef = useRef(restrictedIds || new Set<string>());
  restrictedIdsRef.current = restrictedIds || new Set<string>();
  const movieRef = useRef(movie);
  movieRef.current = movie;
  const onSelectMovieRef = useRef(onSelectMovie);
  onSelectMovieRef.current = onSelectMovie;
  const onMarkRestrictedRef = useRef(onMarkRestricted);
  onMarkRestrictedRef.current = onMarkRestricted;

  const isFullscreen = nativeFullscreen || pseudoFullscreen;

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    hideTimerRef.current = window.setTimeout(() => {
      if (activeMenuRef.current === 'none' && !isScrubbingRef.current) {
        setControlsVisible(false);
      }
    }, 3500);
  }, []);

  const exitFullscreenSafe = useCallback(async () => {
    setPseudoFullscreen(false);
    try {
      const orient = screen.orientation as unknown as { unlock?: () => void };
      orient?.unlock?.();
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } catch {
      // Ignore fullscreen exit failures on mobile webviews
    }
  }, []);

  const handleClose = useCallback(() => {
    void exitFullscreenSafe();
    onClose();
  }, [exitFullscreenSafe, onClose]);

  const scheduleHideRef = useRef(scheduleHide);
  scheduleHideRef.current = scheduleHide;
  const exitFullscreenRef = useRef(exitFullscreenSafe);
  exitFullscreenRef.current = exitFullscreenSafe;

  const handleCloseRef = useRef(handleClose);
  handleCloseRef.current = handleClose;

  const findNextPlayable = useCallback((currentId: string): MovieItem | null => {
    const excluded = new Set([
      ...restrictedIdsRef.current,
      ...failedInSessionRef.current,
      currentId,
    ]);
    const q = queueRef.current || [];
    const idx = q.findIndex((m) => m.videoId === currentId);
    const ordered = idx >= 0 ? [...q.slice(idx + 1), ...q.slice(0, idx)] : q;
    for (const item of ordered) {
      if (isValidFullLengthMovie(item) && !excluded.has(item.videoId)) return item;
    }
    for (const item of catalogRef.current || []) {
      if (isValidFullLengthMovie(item) && !excluded.has(item.videoId)) return item;
    }
    return null;
  }, []);

  const skipRestrictedAndAdvance = useCallback(() => {
    const current = movieRef.current;
    if (!current) return;
    failedInSessionRef.current.add(current.videoId);
    onMarkRestrictedRef.current?.(current.videoId);

    const next = findNextPlayable(current.videoId);
    if (next && onSelectMovieRef.current) {
      onSelectMovieRef.current(next);
      return;
    }

    handleCloseRef.current();
  }, [findNextPlayable]);

  const skipToNextRef = useRef(skipRestrictedAndAdvance);
  skipToNextRef.current = skipRestrictedAndAdvance;

  const movieId = movie?.videoId || '';

  useEffect(() => {
    if (!movieId) return;
    let cancelled = false;
    const isNewMovie = prevMovieIdRef.current !== movieId;
    prevMovieIdRef.current = movieId;

    if (isNewMovie) {
      resumeAtRef.current = 0;
      setCurrentTime(0);
      setDuration(0);
      setQuality('default');
      setCaptionsOn(false);
      setPseudoFullscreen(false);
      setHostMode('standard');
      hostModeRef.current = 'standard';
      qualityRef.current = 'default';
      captionsOnRef.current = false;
    }

    const startAt = Math.max(0, Math.floor(resumeAtRef.current));
    const initialQuality = qualityRef.current;
    const initialCaptions = captionsOnRef.current;
    const initialCaptionSize = captionSizeRef.current;
    const activeHostMode = hostModeRef.current;

    setPlayerReady(false);
    setPlayerState(-1);
    setStartupShield(false);
    setActiveMenu('none');
    setControlsVisible(true);
    setEmbedError(null);
    setPosterMode('hq');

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
          cc_load_policy: initialCaptions ? 1 : 0,
          cc_lang_pref: 'en',
          hl: 'en',
          enablejsapi: 1,
        };
        if (activeHostMode === 'standard') {
          playerVars.origin = window.location.origin;
        }
        if (startAt > 0) playerVars.start = startAt;
        if (initialQuality !== 'default') playerVars.vq = initialQuality;

        playerRef.current = new window.YT.Player(mountEl, {
          host:
            activeHostMode === 'nocookie'
              ? 'https://www.youtube-nocookie.com'
              : 'https://www.youtube.com',
          width: '100%',
          height: '100%',
          videoId: movieId,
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
              if (initialQuality !== 'default') {
                applyQualityToPlayer(e.target, initialQuality);
              }
              if (initialCaptions) {
                applyCaptionsToPlayer(e.target, true, initialCaptionSize);
              }
              try {
                e.target.playVideo();
              } catch {
                // Autoplay blocked by browser; user tap on Play will start playback cleanly
              }
            },
            onApiChange: (e) => {
              if (cancelled) return;
              if (captionsOnRef.current) {
                applyCaptionsToPlayer(e.target, true, captionSizeRef.current);
              }
              if (qualityRef.current !== 'default') {
                applyQualityToPlayer(e.target, qualityRef.current);
              }
            },
            onStateChange: (e) => {
              if (cancelled) return;
              setPlayerReady(true);
              setPlayerState(e.data);
              const d = e.target.getDuration();
              if (Number.isFinite(d) && d > 0) setDuration(d);

              if (e.data === 1) {
                autoSkipCountRef.current = 0;
                if (qualityRef.current !== 'default') {
                  applyQualityToPlayer(e.target, qualityRef.current);
                }
                if (captionsOnRef.current) {
                  applyCaptionsToPlayer(e.target, true, captionSizeRef.current);
                }
                setStartupShield(true);
                if (startupShieldTimerRef.current) {
                  window.clearTimeout(startupShieldTimerRef.current);
                }
                startupShieldTimerRef.current = window.setTimeout(() => {
                  if (!cancelled) setStartupShield(false);
                }, 480);
                scheduleHideRef.current();
              } else {
                if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
                setControlsVisible(true);
              }
            },
            onError: (e) => {
              if (cancelled) return;
              const code = e?.data;
              // Silently probe privacy-enhanced embed host once on restricted error
              if (
                (code === 101 || code === 150) &&
                hostModeRef.current === 'standard' &&
                !nocookieTriedForIdRef.current.has(movieId)
              ) {
                nocookieTriedForIdRef.current.add(movieId);
                hostModeRef.current = 'nocookie';
                setHostMode('nocookie');
                setRetrySeed((n) => n + 1);
                return;
              }

              setPlayerReady(true);
              failedInSessionRef.current.add(movieId);

              if (code === 101 || code === 150 || code === 100) {
                // Immediately remove restricted/unavailable titles and advance cleanly
                onMarkRestrictedRef.current?.(movieId);
                if (autoSkipCountRef.current < 6) {
                  autoSkipCountRef.current += 1;
                  skipToNextRef.current();
                  return;
                }
                handleCloseRef.current();
                return;
              }
              setEmbedError('Unable to load playback right now. Please tap Retry.');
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
          resumeAtRef.current = cur;
          setCurrentTime(cur);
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
      if (startupShieldTimerRef.current) window.clearTimeout(startupShieldTimerRef.current);
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
      if (isNewMovie) {
        void exitFullscreenRef.current();
      }
    };
  }, [movieId, retrySeed]);

  useEffect(() => {
    const syncViewport = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setNativeFullscreen(Boolean(document.fullscreenElement || doc.webkitFullscreenElement));
      setIsLandscape(window.innerWidth > window.innerHeight);
    };
    syncViewport();
    document.addEventListener('fullscreenchange', syncViewport);
    document.addEventListener('webkitfullscreenchange', syncViewport);
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    window.visualViewport?.addEventListener('resize', syncViewport);
    return () => {
      document.removeEventListener('fullscreenchange', syncViewport);
      document.removeEventListener('webkitfullscreenchange', syncViewport);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
      window.visualViewport?.removeEventListener('resize', syncViewport);
    };
  }, []);

  const isPlaying = playerState === 1;
  const isBuffering = !embedError && (playerState === 3 || !playerReady);
  const hideYouTubeOverlay = Boolean(embedError) || playerState !== 1 || startupShield;

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p || embedError) return;
    const state = p.getPlayerState?.() ?? playerState;
    if (state === 1) {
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
      resumeAtRef.current = target;
      p.seekTo(target, true);
      setCurrentTime(target);
      scheduleHide();
    },
    [currentTime, duration, embedError, scheduleHide]
  );

  const toggleRotateFullscreen = useCallback(async () => {
    const el = containerRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    if (!el) return;

    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    const currentlyNativeFs = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);

    if (currentlyNativeFs || pseudoFullscreen) {
      await exitFullscreenSafe();
      scheduleHide();
      return;
    }

    let enteredNative = false;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        enteredNative = true;
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        enteredNative = true;
      }
      if (enteredNative) {
        const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
        await orient?.lock?.('landscape').catch(() => undefined);
      }
    } catch {
      enteredNative = false;
    }

    if (!enteredNative) {
      setPseudoFullscreen(true);
    }
    scheduleHide();
  }, [exitFullscreenSafe, pseudoFullscreen, scheduleHide]);

  useEffect(() => {
    if (!movie) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeMenu !== 'none') {
          setActiveMenu('none');
        } else if (pseudoFullscreen && !nativeFullscreen) {
          setPseudoFullscreen(false);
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
  }, [
    movie,
    activeMenu,
    pseudoFullscreen,
    nativeFullscreen,
    handleClose,
    togglePlay,
    seekBy,
    toggleRotateFullscreen,
  ]);

  const displayTitle = useMemo(
    () => (movie ? sanitizePlayerTitle(movie.title, movie.channelName, movie.channelHandle) : ''),
    [movie]
  );

  if (!movie) return null;

  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const overlayShown = controlsVisible || activeMenu !== 'none' || !isPlaying || Boolean(embedError);

  // Rotate container in pseudo-fullscreen on portrait phones (e.g. iPhone Safari/Chrome where requestFullscreen fails)
  const rotatedPseudoLandscape = pseudoFullscreen && !nativeFullscreen && !isLandscape;
  // Cover full viewport without side black bars whenever landscape or fullscreen is active
  const fullBleedLandscape = isLandscape || isFullscreen;

  const effWidth = rotatedPseudoLandscape ? '100dvh' : '100vw';
  const effHeight = rotatedPseudoLandscape ? '100vw' : '100dvh';
  const stageBoxStyle = fullBleedLandscape
    ? {
        width: `max(${effWidth}, calc(${effHeight} * 16 / 9))`,
        height: `max(${effHeight}, calc(${effWidth} * 9 / 16))`,
      }
    : {
        width: 'min(100vw, calc(100dvh * 16 / 9))',
        aspectRatio: '16 / 9',
      };

  const applyQuality = (qId: string) => {
    setQuality(qId);
    qualityRef.current = qId;
    const p = playerRef.current;
    if (p) {
      let cur = currentTime;
      try {
        const liveCur = p.getCurrentTime();
        if (Number.isFinite(liveCur) && liveCur > 0) cur = liveCur;
      } catch {
        // Use React currentTime fallback
      }
      resumeAtRef.current = cur;
      applyQualityToPlayer(p, qId);
      if (qId !== 'default' && p.loadVideoById) {
        try {
          p.loadVideoById({
            videoId: movie.videoId,
            startSeconds: cur,
            suggestedQuality: qId,
          });
        } catch {
          if (Number.isFinite(cur) && cur > 0) p.seekTo(cur, true);
        }
      } else if (Number.isFinite(cur) && cur > 0) {
        try {
          p.seekTo(cur, true);
        } catch {
          // Ignore seek errors
        }
      }
    }
    setActiveMenu('none');
    scheduleHide();
  };

  const applyCaptions = (enabled: boolean, sizeVal = captionSize) => {
    setCaptionsOn(enabled);
    setCaptionSize(sizeVal);
    captionsOnRef.current = enabled;
    captionSizeRef.current = sizeVal;
    const p = playerRef.current;
    if (p) {
      const ok = applyCaptionsToPlayer(p, enabled, sizeVal);
      if (enabled && !ok) {
        try {
          const cur = p.getCurrentTime();
          if (Number.isFinite(cur) && cur >= 0) resumeAtRef.current = cur;
        } catch {
          // Keep current resumeAtRef
        }
        setRetrySeed((n) => n + 1);
      }
    }
    scheduleHide();
  };

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-player-control], button, input')) {
      return;
    }
    if (activeMenu !== 'none') {
      setActiveMenu('none');
      scheduleHide();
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

  const stopStageBubble = {
    onTouchStart: (e: React.TouchEvent) => e.stopPropagation(),
    onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
    onClick: (e: React.MouseEvent) => e.stopPropagation(),
  };

  const commitSeek = (val: number) => {
    resumeAtRef.current = val;
    setCurrentTime(val);
    playerRef.current?.seekTo(val, true);
    scheduleHide();
  };

  return (
    <div
      ref={containerRef}
      className="fixed z-50 bg-black text-white select-none overflow-hidden flex items-center justify-center touch-manipulation"
      style={
        rotatedPseudoLandscape
          ? {
              width: '100dvh',
              height: '100vw',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%) rotate(90deg)',
              WebkitTapHighlightColor: 'transparent',
            }
          : {
              inset: 0,
              WebkitTapHighlightColor: 'transparent',
            }
      }
      onPointerMove={(e) => {
        const finePointer =
          typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;
        if (finePointer && e.pointerType === 'mouse' && controlsVisible && isPlaying) {
          scheduleHide();
        }
      }}
      onClick={handleStageTap}
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${displayTitle}`}
    >
      {/* Full-bleed Cinema Stage in landscape & clean 16:9 in portrait with YouTube chrome cropped outside */}
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-hidden">
        <div className="relative overflow-hidden bg-black shrink-0" style={stageBoxStyle}>
          <div
            ref={stageRef}
            className="absolute inset-x-0 -top-[68px] h-[calc(100%+136px)] pointer-events-none [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0 [&>iframe]:pointer-events-none"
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
            className={`w-full h-full opacity-35 blur-[2px] ${
              fullBleedLandscape ? 'object-cover' : 'object-contain'
            }`}
          />
        ) : (
          <div
            className="w-full h-full opacity-30"
            style={{ background: `linear-gradient(135deg, ${movie.startColor}, ${movie.endColor})` }}
          />
        )}
        <div className="absolute inset-0 bg-black/55" />
      </div>

      {/* Network Error Recovery Overlay */}
      {embedError && (
        <div
          data-player-control
          className="absolute inset-0 z-30 flex flex-col items-center justify-center px-5 text-center bg-black/88"
          {...stopStageBubble}
        >
          <div
            className="h-14 w-14 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}
          >
            <AlertCircle className="w-7 h-7 text-white" />
          </div>
          <h3 className="font-display text-lg font-bold max-w-md">{embedError}</h3>
          <p className="mt-1.5 text-sm text-white/75 max-w-md line-clamp-2">{displayTitle}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 max-w-md">
            <button
              type="button"
              onClick={() => setRetrySeed((n) => n + 1)}
              className="min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 active:scale-95 transition-all cursor-pointer touch-manipulation select-none"
              style={{
                backgroundColor: 'var(--ff-primary-container)',
                color: 'var(--ff-on-primary-container)',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold bg-white/12 active:scale-95 transition-all cursor-pointer touch-manipulation select-none"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              Back to Movies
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
          data-player-control
          className="flex items-center gap-2 sm:gap-3 px-1 sm:px-3"
          {...stopStageBubble}
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Back to movies"
            className="h-11 w-11 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0 touch-manipulation select-none"
            style={{
              backgroundColor: 'rgba(255,255,255,0.16)',
              color: '#ffffff',
              WebkitTapHighlightColor: 'transparent',
            }}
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
                onClick={() => {
                  setActiveMenu((m) => (m === 'captions' ? 'none' : 'captions'));
                  scheduleHide();
                }}
                aria-label="Captions settings"
                className="h-11 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-transform active:scale-95 cursor-pointer shrink-0 touch-manipulation select-none"
                style={{
                  backgroundColor: captionsOn
                    ? 'var(--ff-primary-container)'
                    : 'rgba(255,255,255,0.16)',
                  color: captionsOn ? 'var(--ff-on-primary-container)' : '#ffffff',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <Subtitles className="w-4 h-4" />
                <span>CC</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveMenu((m) => (m === 'quality' ? 'none' : 'quality'));
                  scheduleHide();
                }}
                aria-label="Video quality settings"
                className="h-11 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-transform active:scale-95 cursor-pointer shrink-0 touch-manipulation select-none"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  color: '#ffffff',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <Settings className="w-4 h-4" />
                <span>{QUALITY_OPTIONS.find((q) => q.id === quality)?.label || 'Auto'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Center Transport Controls */}
        {!embedError ? (
          <div
            data-player-control
            className="flex items-center justify-center gap-6 sm:gap-12 my-auto"
            {...stopStageBubble}
          >
            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="Rewind 10 seconds"
              className="h-12 w-12 sm:h-14 sm:w-14 rounded-full flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer touch-manipulation select-none"
              style={{
                backgroundColor: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] font-bold leading-none mt-0.5">10</span>
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-lg touch-manipulation select-none"
              style={{
                backgroundColor: 'var(--ff-primary-container)',
                color: 'var(--ff-on-primary-container)',
                WebkitTapHighlightColor: 'transparent',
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
              className="h-12 w-12 sm:h-14 sm:w-14 rounded-full flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer touch-manipulation select-none"
              style={{
                backgroundColor: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                WebkitTapHighlightColor: 'transparent',
              }}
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
          data-player-control
          className="px-2 sm:px-4 flex items-center gap-2.5 sm:gap-3"
          {...stopStageBubble}
        >
          <span className="text-xs font-semibold tabular-nums min-w-[42px] text-right text-white">
            {formatTime(currentTime)}
          </span>

          <div className="relative flex-1 flex items-center h-11">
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
              onTouchStart={(e) => {
                e.stopPropagation();
                isScrubbingRef.current = true;
              }}
              onTouchEnd={(e) => {
                e.stopPropagation();
                isScrubbingRef.current = false;
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                isScrubbingRef.current = true;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                isScrubbingRef.current = false;
              }}
              onPointerCancel={() => {
                isScrubbingRef.current = false;
              }}
              onInput={(e) => {
                const val = Number((e.target as HTMLInputElement).value);
                commitSeek(val);
              }}
              onChange={(e) => {
                const val = Number(e.target.value);
                commitSeek(val);
              }}
              aria-label="Seek timeline"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
              style={{ touchAction: 'none', WebkitTapHighlightColor: 'transparent' }}
            />
          </div>

          <span className="text-xs font-semibold tabular-nums min-w-[42px] text-white/85">
            {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={() => void toggleRotateFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Rotate and fullscreen'}
            className="h-11 w-11 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0 touch-manipulation select-none"
            style={{
              backgroundColor: 'rgba(255,255,255,0.16)',
              color: '#ffffff',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Quality Selector Modal */}
      {activeMenu === 'quality' && (
        <div
          data-player-control
          className="absolute top-16 right-3 sm:right-5 z-40 w-52 max-h-[70dvh] overflow-y-auto rounded-2xl p-2 shadow-2xl border border-white/15"
          style={{ backgroundColor: 'rgba(18, 20, 28, 0.96)' }}
          {...stopStageBubble}
        >
          <p className="px-3 py-1.5 text-xs font-semibold text-white/60">Video Quality</p>
          {QUALITY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => applyQuality(opt.id)}
              className="w-full min-h-[42px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium active:bg-white/15 cursor-pointer touch-manipulation select-none"
              style={{
                color: quality === opt.id ? 'var(--ff-primary-container)' : '#ffffff',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <span>{opt.label}</span>
              {quality === opt.id && <span className="h-2 w-2 rounded-full bg-current" />}
            </button>
          ))}
        </div>
      )}

      {/* Captions Selector Modal */}
      {activeMenu === 'captions' && (
        <div
          data-player-control
          className="absolute top-16 right-3 sm:right-5 z-40 w-60 max-h-[70dvh] overflow-y-auto rounded-2xl p-3 shadow-2xl border border-white/15"
          style={{ backgroundColor: 'rgba(18, 20, 28, 0.96)' }}
          {...stopStageBubble}
        >
          <p className="px-1 pb-2 text-xs font-semibold text-white/60">English Captions (CC)</p>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            <button
              type="button"
              onClick={() => applyCaptions(false)}
              className="min-h-[40px] py-2 rounded-xl text-xs font-semibold active:scale-95 cursor-pointer touch-manipulation select-none"
              style={{
                backgroundColor: !captionsOn
                  ? 'var(--ff-primary-container)'
                  : 'rgba(255,255,255,0.1)',
                color: !captionsOn ? 'var(--ff-on-primary-container)' : '#ffffff',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              Off
            </button>
            <button
              type="button"
              onClick={() => applyCaptions(true)}
              className="min-h-[40px] py-2 rounded-xl text-xs font-semibold active:scale-95 cursor-pointer touch-manipulation select-none"
              style={{
                backgroundColor: captionsOn
                  ? 'var(--ff-primary-container)'
                  : 'rgba(255,255,255,0.1)',
                color: captionsOn ? 'var(--ff-on-primary-container)' : '#ffffff',
                WebkitTapHighlightColor: 'transparent',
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
                className="w-full min-h-[38px] flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium active:bg-white/15 cursor-pointer touch-manipulation select-none"
                style={{
                  color:
                    captionsOn && captionSize === sz.id ? 'var(--ff-primary-container)' : '#ffffff',
                  WebkitTapHighlightColor: 'transparent',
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
