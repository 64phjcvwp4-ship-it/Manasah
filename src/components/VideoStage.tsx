import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  VIDEO_FINAL_FRAME_SRC,
  VIDEO_HD_SRC,
  VIDEO_POSTER_SRC,
  VIDEO_SRC,
} from '../data/content';

const INTRO_FALLBACK_DURATION = 10;

interface VideoStageProps {
  mode: 'intro' | 'ambient';
  isMuted: boolean;
  replaySignal: number;
  onIntroComplete: () => void;
  onSkipIntro: () => void;
  onToggleMute: () => void;
}

export function VideoStage({
  mode,
  isMuted,
  replaySignal,
  onIntroComplete,
  onSkipIntro,
  onToggleMute,
}: VideoStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stillLayerRef = useRef<HTMLDivElement | null>(null);
  const ambientWrapRef = useRef<HTMLDivElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const completedIntroRef = useRef(false);
  const modeRef = useRef(mode);
  const mutedRef = useRef(isMuted);

  const [videoError, setVideoError] = useState(false);

  modeRef.current = mode;
  mutedRef.current = isMuted;

  const setProgressScale = (progress: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress)).toFixed(4)})`;
    }
  };

  // Sync mute state on the intro video immediately.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = isMuted || mode !== 'intro';
    el.volume = 0.9;
  }, [isMuted, mode]);

  // Start or replay the intro from the beginning.
  useEffect(() => {
    if (mode !== 'intro') return;
    const el = videoRef.current;
    completedIntroRef.current = false;
    setProgressScale(0);

    if (el) {
      try {
        el.currentTime = 0;
      } catch {
        // Metadata may still be loading.
      }
      el.muted = mutedRef.current;
      el.volume = 0.9;
      el.play().catch(() => {
        el.muted = true;
        el.play().catch(() => {});
      });
    }
  }, [mode, replaySignal]);

  // Hold quietly on the final frame once we enter the still landing view (or Skip intro).
  useEffect(() => {
    if (mode !== 'ambient') return;
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    el.pause();
    if (Number.isFinite(el.duration) && el.duration > 0) {
      try {
        el.currentTime = Math.max(0, el.duration - 0.04);
      } catch {
        // Metadata may still be loading; onLoadedMetadata handles initial state.
      }
    }
  }, [mode]);

  // Smooth progress bar update during the intro sequence (direct DOM transform, zero React re-renders).
  useEffect(() => {
    if (mode !== 'intro') return;
    let rafId = 0;

    const tick = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const el = videoRef.current;
      if (el && !videoError) {
        const duration =
          Number.isFinite(el.duration) && el.duration > 0
            ? el.duration
            : INTRO_FALLBACK_DURATION;
        const progress = Math.min(1, Math.max(0, el.currentTime / duration));
        setProgressScale(progress);

        if (
          !completedIntroRef.current &&
          el.duration > 0 &&
          el.currentTime >= el.duration - 0.05
        ) {
          completedIntroRef.current = true;
          el.pause();
          setProgressScale(1);
          onIntroComplete();
          return;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, onIntroComplete, videoError]);

  const handleEnded = () => {
    if (modeRef.current === 'intro' && !completedIntroRef.current) {
      completedIntroRef.current = true;
      setProgressScale(1);
      onIntroComplete();
    }
  };

  const handleLoadedMetadata = () => {
    const el = videoRef.current;
    if (!el) return;
    if (modeRef.current === 'ambient' && Number.isFinite(el.duration) && el.duration > 0) {
      try {
        el.currentTime = Math.max(0, el.duration - 0.04);
      } catch {
        // Ignore timing errors.
      }
      el.pause();
    }
  };

  const showStill = mode === 'ambient' || videoError;

  // Drive scroll-linked scale, scrim, obsidian veil, and animation pause state directly on DOM nodes.
  useEffect(() => {
    let rafId = 0;

    const applyScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const viewport = window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, y / (viewport * 0.9)));
      const inIntro = modeRef.current === 'intro';

      if (stillLayerRef.current) {
        const scale = inIntro ? 1 : 1 + progress * 0.032;
        stillLayerRef.current.style.transform = `scale(${scale.toFixed(4)})`;
      }
      if (scrimRef.current) {
        const scrim = inIntro ? 0 : Math.max(0, 1 - progress * 2.2);
        scrimRef.current.style.opacity = scrim.toFixed(3);
      }
      if (veilRef.current) {
        const veil = inIntro ? 0 : Math.min(0.96, Math.max(0, (progress - 0.14) * 1.28));
        veilRef.current.style.opacity = veil.toFixed(3);
      }
      if (ambientWrapRef.current) {
        const shouldPause = inIntro || document.hidden || progress >= 0.98;
        ambientWrapRef.current.dataset.bgPaused = shouldPause ? 'true' : 'false';
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyScroll);
    };

    applyScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('visibilitychange', applyScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('visibilitychange', applyScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [mode]);

  return (
    <>
      {/* Persistent full-bleed intro video + enhanced final-frame photograph */}
      <div
        className={`fixed inset-0 z-0 overflow-hidden pointer-events-none transition-colors duration-700 ${
          mode === 'intro' ? 'bg-black' : 'bg-[#050506]'
        }`}
        aria-hidden="true"
      >
        {/* Intro video (plays full-width uncropped on portrait phones, full-bleed in landscape) */}
        {!videoError && (
          <video
            ref={videoRef}
            muted={isMuted || mode !== 'intro'}
            playsInline
            poster={VIDEO_POSTER_SRC}
            preload={mode === 'intro' ? 'auto' : 'metadata'}
            autoPlay={mode === 'intro'}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleEnded}
            onError={() => setVideoError(true)}
            className={`absolute inset-0 h-full w-full object-center portrait:object-contain landscape:object-cover transition-opacity duration-700 ${
              showStill ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <source src={VIDEO_HD_SRC} type="video/mp4" />
            <source src={VIDEO_SRC} type="video/quicktime" />
          </video>
        )}

        {/* Enhanced, color-graded final-frame photograph fading in smoothly after the intro */}
        <div
          ref={stillLayerRef}
          className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${
            showStill ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transform: 'scale(1)' }}
        >
          {/* Living-photograph slow breathing wrapper (paused automatically when scrolled under obsidian) */}
          <div
            ref={ambientWrapRef}
            data-bg-paused={showStill ? 'false' : 'true'}
            className="relative h-full w-full maloxie-still-settle"
          >
            <img
              src={VIDEO_FINAL_FRAME_SRC}
              onError={(e) => {
                e.currentTarget.src = VIDEO_POSTER_SRC;
              }}
              alt=""
              decoding="async"
              className="h-full w-full object-cover object-center"
            />

            {/* Soft alabaster atmospheric halo tucked behind the sculpted white M */}
            <div
              className="absolute inset-0 maloxie-crest-glow mix-blend-screen"
              style={{
                background:
                  'radial-gradient(ellipse 18% 16% at 50% 25.5%, rgba(242,248,244,0.34) 0%, rgba(210,230,218,0.12) 45%, transparent 78%)',
              }}
            />

            {/* Warm emerald-gold sunlight radiance pooling softly around the hiker */}
            <div
              className="absolute inset-0 maloxie-sun-breathe mix-blend-screen"
              style={{
                background:
                  'radial-gradient(ellipse 36% 20% at 51% 78%, rgba(196,238,118,0.32) 0%, rgba(118,182,74,0.14) 44%, transparent 78%)',
              }}
            />

            {/* Delicate alpine mist drifting quietly along the diagonal pine ridge */}
            <div
              className="absolute -inset-x-[12%] top-[28%] h-[42%] maloxie-mist-drift mix-blend-screen"
              style={{
                background:
                  'radial-gradient(ellipse 52% 40% at 44% 52%, rgba(215,232,222,0.22) 0%, rgba(164,196,178,0.08) 46%, transparent 76%)',
              }}
            />

            {/* Subtle cool twilight top bloom + rich fine-art film vignette */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 88% 82% at 50% 48%, transparent 48%, rgba(3,5,4,0.46) 86%, rgba(2,4,3,0.72) 100%)',
              }}
            />

            {/* Whisper of moonlight grazing the upper canopy */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,28,22,0.24) 0%, transparent 26%, transparent 76%, rgba(4,6,5,0.44) 100%)',
              }}
            />
          </div>
        </div>

        {/* Subtle bottom-edge contrast on the pure forest opening so quiet controls stay readable */}
        <div
          ref={scrimRef}
          className="absolute inset-0"
          style={{
            opacity: 0,
            background:
              'linear-gradient(180deg, rgba(5,5,6,0) 0%, rgba(5,5,6,0) 76%, rgba(5,5,6,0.46) 100%)',
          }}
        />

        {/* Smooth blend into the seamless obsidian canvas as the visitor scrolls down */}
        <div
          ref={veilRef}
          className="absolute inset-0 bg-[#050506]"
          style={{ opacity: 0 }}
        />
      </div>

      {/* Full-screen intro controls overlay */}
      <div
        className={`fixed inset-0 z-50 flex flex-col justify-end transition-opacity duration-700 ease-out ${
          mode === 'intro' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={mode !== 'intro'}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 sm:pb-8">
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
            ref={progressBarRef}
            className="h-full w-full origin-left bg-white/90"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </>
  );
}

interface ReplayIntroControlProps {
  onReplayIntro: () => void;
}

export function ReplayIntroControl({ onReplayIntro }: ReplayIntroControlProps) {
  return (
    <button
      type="button"
      onClick={onReplayIntro}
      aria-label="Replay intro video"
      className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-white/15 bg-black/35 px-3 py-2 text-[11px] font-medium text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:bg-black/55 hover:text-white cursor-pointer sm:gap-2 sm:px-4 sm:text-xs"
    >
      <RotateCcw className="h-3.5 w-3.5" />
      <span>Replay intro</span>
    </button>
  );
}
