import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { VIDEO_HD_SRC, VIDEO_POSTER_SRC, VIDEO_SRC } from '../data/content';

const INTRO_HANDOFF_TIME = 9.35;
const LOOP_START_TIME = 6.6;
const LOOP_SWAP_TIME = 9.25;
const CROSSFADE_MS = 900;

interface VideoStageProps {
  mode: 'intro' | 'ambient';
  isMuted: boolean;
  isPaused: boolean;
  scrollProgress: number;
  replaySignal: number;
  onIntroComplete: () => void;
  onSkipIntro: () => void;
  onToggleMute: () => void;
}

export function VideoStage({
  mode,
  isMuted,
  isPaused,
  scrollProgress,
  replaySignal,
  onIntroComplete,
  onSkipIntro,
  onToggleMute,
}: VideoStageProps) {
  const videoRefs = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([null, null]);
  const activeLayerRef = useRef<0 | 1>(0);
  const swappingRef = useRef(false);
  const completedIntroRef = useRef(false);
  const modeRef = useRef(mode);
  const mutedRef = useRef(isMuted);
  const pausedRef = useRef(isPaused);

  const [activeLayer, setActiveLayer] = useState<0 | 1>(0);
  const [introProgress, setIntroProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);

  modeRef.current = mode;
  mutedRef.current = isMuted;
  pausedRef.current = isPaused;

  const setLayerVolumeAndMute = (el: HTMLVideoElement | null, shouldBeAudible: boolean) => {
    if (!el) return;
    el.muted = !shouldBeAudible;
    el.volume = modeRef.current === 'intro' ? 0.9 : 0.25;
  };

  // Sync mute state immediately when user toggles sound.
  useEffect(() => {
    const active = videoRefs.current[activeLayerRef.current];
    const standby = videoRefs.current[activeLayerRef.current === 0 ? 1 : 0];
    setLayerVolumeAndMute(active, !isMuted);
    setLayerVolumeAndMute(standby, false);
  }, [isMuted, mode, activeLayer]);

  // Sync pause/play in ambient mode.
  useEffect(() => {
    if (mode !== 'ambient') return;
    const active = videoRefs.current[activeLayerRef.current];
    if (!active) return;

    if (isPaused) {
      active.pause();
    } else {
      if (active.currentTime < LOOP_START_TIME || active.currentTime >= LOOP_SWAP_TIME) {
        active.currentTime = LOOP_START_TIME;
      }
      active.play().catch(() => {
        // Autoplay may be blocked without mute; retry muted if needed.
        active.muted = true;
        active.play().catch(() => {});
      });
    }
  }, [isPaused, mode]);

  // Handle intro start & replay triggers cleanly.
  useEffect(() => {
    if (mode !== 'intro') return;
    const primary = videoRefs.current[0];
    const standby = videoRefs.current[1];
    completedIntroRef.current = false;
    swappingRef.current = false;
    activeLayerRef.current = 0;
    setActiveLayer(0);
    setIntroProgress(0);

    if (standby) {
      standby.pause();
      try {
        standby.currentTime = LOOP_START_TIME;
      } catch {
        // Metadata may still be loading; onLoadedMetadata handles initial seek.
      }
      setLayerVolumeAndMute(standby, false);
    }

    if (primary) {
      try {
        primary.currentTime = 0;
      } catch {
        // Metadata may still be loading.
      }
      setLayerVolumeAndMute(primary, !mutedRef.current);
      primary.play().catch(() => {
        primary.muted = true;
        primary.play().catch(() => {});
      });
    }
  }, [mode, replaySignal]);

  // Crossfade to the scenic forest loop whenever entering ambient mode directly (e.g. Skip intro or reduced motion).
  useEffect(() => {
    if (mode !== 'ambient') return;
    const currentIdx = activeLayerRef.current;
    const current = videoRefs.current[currentIdx];
    const nextIdx: 0 | 1 = currentIdx === 0 ? 1 : 0;
    const next = videoRefs.current[nextIdx];

    if (current && current.currentTime >= LOOP_START_TIME && current.currentTime < LOOP_SWAP_TIME) {
      if (pausedRef.current) {
        current.pause();
      } else {
        setLayerVolumeAndMute(current, !mutedRef.current);
        current.play().catch(() => {});
      }
      return;
    }

    if (next) {
      try {
        next.currentTime = pausedRef.current ? 7.5 : LOOP_START_TIME;
      } catch {
        // Will settle on metadata load.
      }
      setLayerVolumeAndMute(next, !mutedRef.current && !pausedRef.current);
      if (!pausedRef.current) {
        next.play().catch(() => {
          next.muted = true;
          next.play().catch(() => {});
        });
      } else {
        next.pause();
      }
      activeLayerRef.current = nextIdx;
      setActiveLayer(nextIdx);
      if (current) {
        window.setTimeout(() => {
          if (activeLayerRef.current !== currentIdx && current) {
            current.pause();
            try {
              current.currentTime = LOOP_START_TIME;
            } catch {
              // Ignore seek timing issues before metadata.
            }
          }
        }, CROSSFADE_MS);
      }
    }
  }, [mode]);

  // Progress & seamless loop tracking loop.
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const idx = activeLayerRef.current;
      const active = videoRefs.current[idx];

      if (active && !videoError) {
        if (modeRef.current === 'intro') {
          const duration = INTRO_HANDOFF_TIME;
          const progress = Math.min(1, Math.max(0, active.currentTime / duration));
          setIntroProgress(progress);

          if (!completedIntroRef.current && active.currentTime >= INTRO_HANDOFF_TIME) {
            completedIntroRef.current = true;
            onIntroComplete();
          }
        } else if (!pausedRef.current && !swappingRef.current) {
          if (active.currentTime >= LOOP_SWAP_TIME) {
            const nextIdx: 0 | 1 = idx === 0 ? 1 : 0;
            const next = videoRefs.current[nextIdx];
            if (next) {
              swappingRef.current = true;
              try {
                next.currentTime = LOOP_START_TIME;
              } catch {
                // Ignore if buffering.
              }
              setLayerVolumeAndMute(next, !mutedRef.current);
              setLayerVolumeAndMute(active, false);
              next.play().catch(() => {
                next.muted = true;
                next.play().catch(() => {});
              });
              activeLayerRef.current = nextIdx;
              setActiveLayer(nextIdx);

              window.setTimeout(() => {
                active.pause();
                try {
                  active.currentTime = LOOP_START_TIME;
                } catch {
                  // Ignore.
                }
                swappingRef.current = false;
              }, CROSSFADE_MS);
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onIntroComplete, videoError]);

  const handleEnded = (layerIndex: 0 | 1) => {
    if (layerIndex !== activeLayerRef.current) return;
    if (modeRef.current === 'intro' && !completedIntroRef.current) {
      completedIntroRef.current = true;
      onIntroComplete();
      return;
    }
    // Safety fallback if the tab was backgrounded past LOOP_SWAP_TIME.
    const el = videoRefs.current[layerIndex];
    if (el && modeRef.current === 'ambient' && !pausedRef.current) {
      try {
        el.currentTime = LOOP_START_TIME;
      } catch {
        // Ignore.
      }
      el.play().catch(() => {});
    }
  };

  const handleLoadedMetadata = (layerIndex: 0 | 1) => {
    const el = videoRefs.current[layerIndex];
    if (!el) return;
    if (layerIndex === 1) {
      try {
        el.currentTime = modeRef.current === 'ambient' && pausedRef.current ? 7.5 : LOOP_START_TIME;
      } catch {
        // Ignore.
      }
    } else if (modeRef.current === 'ambient' && activeLayerRef.current === 0) {
      try {
        el.currentTime = pausedRef.current ? 7.5 : LOOP_START_TIME;
      } catch {
        // Ignore.
      }
    }
  };

  // Adaptive veil: 100% clear right after the intro so the forest shows alone; smoothly turns crisp white as the user scrolls down.
  const scrimReveal = mode === 'intro' ? 0 : Math.max(0, 1 - scrollProgress * 2.2);
  const veilOpacity =
    mode === 'intro' ? 0 : Math.min(0.90, Math.max(0, (scrollProgress - 0.14) * 1.25));
  // Keep 1:1 crisp pixel mapping at rest; apply only a faint cinematic drift deeper down the page.
  const ambientScale = mode === 'intro' ? 1 : 1 + scrollProgress * 0.025;

  return (
    <>
      {/* Persistent full-bleed video stage */}
      <div
        className="fixed inset-0 z-0 overflow-hidden bg-obsidian pointer-events-none"
        aria-hidden="true"
      >
        {!videoError ? (
          <>
            {[0, 1].map((idx) => {
              const layerIndex = idx as 0 | 1;
              const isVisible = activeLayer === layerIndex;
              return (
                <video
                  key={layerIndex}
                  ref={(node) => {
                    videoRefs.current[layerIndex] = node;
                  }}
                  poster={layerIndex === 1 ? VIDEO_POSTER_SRC : undefined}
                  muted={isMuted || activeLayer !== layerIndex}
                  playsInline
                  preload="auto"
                  autoPlay={layerIndex === 0 && mode === 'intro'}
                  onLoadedMetadata={() => handleLoadedMetadata(layerIndex)}
                  onEnded={() => handleEnded(layerIndex)}
                  className="absolute inset-0 h-full w-full object-cover object-center will-change-transform transition-opacity duration-[900ms] ease-out"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: `scale(${ambientScale.toFixed(4)})`,
                  }}
                >
                  <source src={VIDEO_HD_SRC} type="video/mp4" />
                  <source
                    src={VIDEO_SRC}
                    type="video/quicktime"
                    onError={() => setVideoError(true)}
                  />
                </video>
              );
            })}
          </>
        ) : (
          <img
            src={VIDEO_POSTER_SRC}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Subtle bottom-edge contrast only on the pure forest opening so quiet controls stay readable */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: scrimReveal,
            background:
              'linear-gradient(180deg, rgba(7,10,8,0) 0%, rgba(7,10,8,0) 76%, rgba(7,10,8,0.45) 100%)',
          }}
        />

        {/* Smooth transition to the subtle soft white canvas as the user scrolls down */}
        <div
          className="absolute inset-0 bg-[#f1f4f1] transition-opacity duration-300"
          style={{ opacity: veilOpacity }}
        />
      </div>

      {/* Full-screen intro controls overlay */}
      <div
        className={`fixed inset-0 z-50 flex flex-col justify-end transition-opacity duration-700 ease-out ${
          mode === 'intro' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={mode !== 'intro'}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 pb-8 sm:px-10">
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-white/25 bg-obsidian/55 px-4 py-2 text-xs font-medium tracking-wide text-white backdrop-blur-md transition-colors hover:border-white/50 hover:bg-obsidian/80 cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{isMuted ? 'Unmute' : 'Mute'}</span>
          </button>

          <button
            type="button"
            onClick={onSkipIntro}
            className="inline-flex min-h-[40px] items-center whitespace-nowrap shrink-0 rounded-full border border-white/25 bg-white/95 px-5 py-2 text-xs font-semibold text-forest transition-colors hover:bg-white cursor-pointer"
          >
            Skip intro
          </button>
        </div>

        {/* Hairline progress indicator along bottom edge */}
        <div className="h-[2px] w-full bg-white/15">
          <div
            className="h-full w-full origin-left bg-white/90 will-change-transform"
            style={{ transform: `scaleX(${introProgress})` }}
          />
        </div>
      </div>
    </>
  );
}

interface AmbientControlsProps {
  isMuted: boolean;
  isPaused: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
}

export function AmbientControls({
  isMuted,
  isPaused,
  onToggleMute,
  onTogglePause,
}: AmbientControlsProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute background audio' : 'Mute background audio'}
        className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-white/15 bg-obsidian/55 px-3.5 py-2 text-xs font-medium text-white/95 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white cursor-pointer"
      >
        {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        <span>{isMuted ? 'Unmute' : 'Sound on'}</span>
      </button>

      <button
        type="button"
        onClick={onTogglePause}
        aria-label={isPaused ? 'Resume background video' : 'Pause background video'}
        className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-white/15 bg-obsidian/55 px-3.5 py-2 text-xs font-medium text-white/95 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white cursor-pointer"
      >
        {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        <span>{isPaused ? 'Play' : 'Pause'}</span>
      </button>
    </div>
  );
}
