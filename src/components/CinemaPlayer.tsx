import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Subtitles,
} from 'lucide-react';
import type { MovieItem } from '../data/movies';

interface CinemaPlayerProps {
  movie: MovieItem | null;
  onClose: () => void;
}

interface YTPlayerInstance {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  setPlaybackQuality: (q: string) => void;
  getPlaybackQuality: () => string;
  loadModule?: (mod: string) => void;
  unloadModule?: (mod: string) => void;
  setOption?: (mod: string, option: string, value: unknown) => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
      };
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

let ytApiPromise: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

export function CinemaPlayer({ movie, onClose }: CinemaPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [controlsVisible, setControlsVisible] = useState(true);
  const [playerState, setPlayerState] = useState<number>(-1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [quality, setQuality] = useState('default');
  const [captionsOn, setCaptionsOn] = useState(false);
  const [captionSize, setCaptionSize] = useState(0);
  const [activeMenu, setActiveMenu] = useState<'none' | 'quality' | 'captions'>('none');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const resetHideTimer = useCallback(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible((prev) => (activeMenu === 'none' ? false : prev));
    }, 3500);
  }, [activeMenu]);

  useEffect(() => {
    if (!movie) return;
    let cancelled = false;
    setPlayerState(-1);
    setCurrentTime(0);
    setDuration(0);
    setActiveMenu('none');
    setControlsVisible(true);

    void loadYouTubeApi().then(() => {
      if (cancelled || !stageRef.current || !window.YT?.Player) return;
      stageRef.current.innerHTML = '';
      const mountEl = document.createElement('div');
      mountEl.className = 'w-full h-full';
      stageRef.current.appendChild(mountEl);

      playerRef.current = new window.YT.Player(mountEl, {
        videoId: movie.videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          cc_load_policy: 0,
        },
        events: {
          onReady: (e) => {
            if (cancelled) return;
            setDuration(e.target.getDuration() || 0);
            e.target.playVideo();
          },
          onStateChange: (e) => {
            if (cancelled) return;
            setPlayerState(e.data);
            const d = e.target.getDuration();
            if (d > 0) setDuration(d);
          },
        },
      });
    });

    const interval = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        const cur = p.getCurrentTime();
        const dur = p.getDuration();
        if (Number.isFinite(cur)) setCurrentTime(cur);
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // Player initializing
      }
    }, 500);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, [movie]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  if (!movie) return null;

  const isPlaying = playerState === 1;
  const isBuffering = playerState === 3 || playerState === -1;
  const hideYouTubeOverlay = playerState === -1 || playerState === 0 || playerState === 2;

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (isPlaying) p.pauseVideo();
    else p.playVideo();
    resetHideTimer();
  };

  const seekBy = (delta: number) => {
    const p = playerRef.current;
    if (!p) return;
    const target = Math.max(0, Math.min(duration || 99999, (p.getCurrentTime() || 0) + delta));
    p.seekTo(target, true);
    setCurrentTime(target);
    resetHideTimer();
  };

  const toggleRotateFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
        await orient?.lock?.('landscape').catch(() => undefined);
      } else {
        const orient = screen.orientation as unknown as { unlock?: () => void };
        orient?.unlock?.();
        await document.exitFullscreen();
      }
    } catch {
      // Orientation lock not supported on desktop browsers
    }
    resetHideTimer();
  };

  const applyQuality = (qId: string) => {
    setQuality(qId);
    try {
      playerRef.current?.setPlaybackQuality(qId);
    } catch {
      // Ignore
    }
    setActiveMenu('none');
    resetHideTimer();
  };

  const applyCaptions = (enabled: boolean, sizeVal = captionSize) => {
    setCaptionsOn(enabled);
    setCaptionSize(sizeVal);
    const p = playerRef.current;
    if (p) {
      try {
        if (enabled) {
          p.loadModule?.('captions');
          p.setOption?.('captions', 'fontSize', sizeVal);
        } else {
          p.unloadModule?.('captions');
        }
      } catch {
        // Ignore
      }
    }
    resetHideTimer();
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black text-white select-none overflow-hidden"
      onMouseMove={resetHideTimer}
      onClick={() => {
        if (activeMenu !== 'none') {
          setActiveMenu('none');
          return;
        }
        setControlsVisible((v) => !v);
      }}
    >
      {/* YouTube IFrame Host */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div ref={stageRef} className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0" />
      </div>

      {/* Cinema Cover Shield hides YouTube end screens / paused related grids / unstarted brand overlays */}
      <div
        className="absolute inset-0 bg-black/95 transition-opacity duration-200 pointer-events-none"
        style={{ opacity: hideYouTubeOverlay ? 1 : 0 }}
      />

      {/* Top edge shield while active */}
      <div
        className="absolute inset-x-0 top-0 h-16 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.82), rgba(0,0,0,0))',
        }}
      />

      {/* ExoPlayer-style Controls Overlay */}
      <div
        className="absolute inset-0 flex flex-col justify-between transition-opacity duration-200"
        style={{
          opacity: controlsVisible || activeMenu !== 'none' || !isPlaying ? 1 : 0,
          pointerEvents: controlsVisible || activeMenu !== 'none' || !isPlaying ? 'auto' : 'none',
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.12) 25%, rgba(0,0,0,0.12) 72%, rgba(0,0,0,0.85) 100%)',
        }}
      >
        {/* Top Bar */}
        <div
          className="flex items-center gap-2 px-3 sm:px-5 pt-3 sm:pt-4"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to movies"
            className="h-11 w-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h2 className="flex-1 min-w-0 font-display text-[15px] sm:text-base font-semibold truncate">
            {movie.title}
          </h2>

          <button
            type="button"
            onClick={() => setActiveMenu((m) => (m === 'captions' ? 'none' : 'captions'))}
            aria-label="Captions settings"
            className="h-10 px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold hover:bg-white/15 transition-colors cursor-pointer"
            style={{
              backgroundColor: captionsOn ? 'var(--ff-primary)' : 'rgba(255,255,255,0.12)',
            }}
          >
            <Subtitles className="w-4 h-4" />
            <span className="hidden sm:inline">CC</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMenu((m) => (m === 'quality' ? 'none' : 'quality'))}
            aria-label="Video quality settings"
            className="h-10 px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold hover:bg-white/15 transition-colors cursor-pointer"
            style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">
              {QUALITY_OPTIONS.find((q) => q.id === quality)?.label || 'Auto'}
            </span>
          </button>
        </div>

        {/* Center Transport Controls */}
        <div
          className="flex items-center justify-center gap-8 sm:gap-12"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => seekBy(-10)}
            aria-label="Rewind 10 seconds"
            className="h-12 w-12 rounded-full flex items-center justify-center bg-white/12 hover:bg-white/25 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="h-16 w-16 rounded-full flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: 'var(--ff-primary)',
              color: '#ffffff',
            }}
          >
            {isBuffering ? (
              <span className="h-7 w-7 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-7 h-7 fill-white" />
            ) : (
              <Play className="w-7 h-7 fill-white ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => seekBy(10)}
            aria-label="Forward 10 seconds"
            className="h-12 w-12 rounded-full flex items-center justify-center bg-white/12 hover:bg-white/25 transition-colors cursor-pointer"
          >
            <RotateCw className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom Scrubber & Single Rotate/Fullscreen Button */}
        <div
          className="px-4 sm:px-6 pb-4 sm:pb-5 flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-xs font-medium tabular-nums w-12 text-right">
            {formatTime(currentTime)}
          </span>

          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            value={Math.min(currentTime, Math.max(1, duration))}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentTime(val);
              playerRef.current?.seekTo(val, true);
              resetHideTimer();
            }}
            aria-label="Seek timeline"
            className="flex-1 h-1.5 rounded-full cursor-pointer accent-white"
            style={{ accentColor: 'var(--ff-primary)' }}
          />

          <span className="text-xs font-medium tabular-nums w-12 text-white/80">
            {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={toggleRotateFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Rotate and fullscreen'}
            className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Quality Selector Modal */}
      {activeMenu === 'quality' && (
        <div
          className="absolute top-16 right-4 z-30 w-52 rounded-2xl p-2 shadow-2xl border border-white/15"
          style={{ backgroundColor: 'rgba(18, 20, 28, 0.96)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-3 py-1.5 text-xs font-semibold text-white/60">Video Quality</p>
          {QUALITY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => applyQuality(opt.id)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/10 cursor-pointer"
              style={{
                color: quality === opt.id ? 'var(--ff-primary)' : '#ffffff',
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
          className="absolute top-16 right-4 z-30 w-60 rounded-2xl p-3 shadow-2xl border border-white/15"
          style={{ backgroundColor: 'rgba(18, 20, 28, 0.96)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-1 pb-2 text-xs font-semibold text-white/60">Captions (CC)</p>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            <button
              type="button"
              onClick={() => applyCaptions(false)}
              className="py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: !captionsOn ? 'var(--ff-primary)' : 'rgba(255,255,255,0.1)',
              }}
            >
              Off
            </button>
            <button
              type="button"
              onClick={() => applyCaptions(true)}
              className="py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: captionsOn ? 'var(--ff-primary)' : 'rgba(255,255,255,0.1)',
              }}
            >
              On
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
                  color: captionsOn && captionSize === sz.id ? 'var(--ff-primary)' : '#ffffff',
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
