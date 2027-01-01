import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { formatPrice, getDiscountPercent, type MaloxieProduct } from '../data/content';
import { hasAccessToProduct } from '../lib/store';

interface AppHeroTheme {
  bgFrom: string;
  bgMid: string;
  bgTo: string;
  glow: string;
  glowStrong: string;
  accent: string;
  borderActive: string;
  watermarkText: string;
  headlineTop: string;
  headlineBottom: string;
  mockup: string;
  mockupAlt: string;
}

const APP_HERO_THEMES: Record<string, AppHeroTheme> = {
  forge: {
    bgFrom: '#111317',
    bgMid: '#2a3139',
    bgTo: '#050506',
    glow: 'rgba(226, 232, 240, 0.24)',
    glowStrong: 'rgba(241, 245, 249, 0.34)',
    accent: '#e2e8f0',
    borderActive: 'rgba(226, 232, 240, 0.65)',
    watermarkText: 'Maloxie Forge',
    headlineTop: 'Maloxie Forge',
    headlineBottom: '& All Five Apps',
    mockup: '/assets/hero/mockup-forge.webp',
    mockupAlt: 'Maloxie Forge dual iPhone mockup showing the unified workspace',
  },
  habit: {
    bgFrom: '#14092c',
    bgMid: '#43258c',
    bgTo: '#050408',
    glow: 'rgba(139, 92, 246, 0.36)',
    glowStrong: 'rgba(167, 139, 250, 0.45)',
    accent: '#c4b5fd',
    borderActive: 'rgba(167, 139, 250, 0.78)',
    watermarkText: 'Habit Tracker',
    headlineTop: 'Habit Tracker',
    headlineBottom: '& Freeze Streaks',
    mockup: '/assets/hero/mockup-habit.webp',
    mockupAlt: 'Maloxie Habit Tracker dual iPhone mockup showing daily habits and 16-week heatmap',
  },
  body: {
    bgFrom: '#07142e',
    bgMid: '#1d4eb5',
    bgTo: '#04060c',
    glow: 'rgba(59, 130, 246, 0.38)',
    glowStrong: 'rgba(96, 165, 250, 0.46)',
    accent: '#93c5fd',
    borderActive: 'rgba(96, 165, 250, 0.78)',
    watermarkText: 'Body Progress',
    headlineTop: 'Body Progress',
    headlineBottom: '& Photo Trends',
    mockup: '/assets/hero/mockup-body.webp',
    mockupAlt: 'Maloxie Body Progress dual iPhone mockup showing transformation goals and trends',
  },
  study: {
    bgFrom: '#20070d',
    bgMid: '#78182b',
    bgTo: '#060304',
    glow: 'rgba(225, 29, 72, 0.34)',
    glowStrong: 'rgba(251, 113, 133, 0.42)',
    accent: '#fda4af',
    borderActive: 'rgba(251, 113, 133, 0.78)',
    watermarkText: 'Study Planner',
    headlineTop: 'Study Planner',
    headlineBottom: '& Focus Blocks',
    mockup: '/assets/hero/mockup-study.webp',
    mockupAlt: 'Maloxie Study Planner dual iPhone mockup showing daily study board and deep work intro',
  },
  meal: {
    bgFrom: '#1c110a',
    bgMid: '#684122',
    bgTo: '#070503',
    glow: 'rgba(214, 158, 102, 0.32)',
    glowStrong: 'rgba(235, 187, 132, 0.4)',
    accent: '#e2c09a',
    borderActive: 'rgba(214, 158, 102, 0.78)',
    watermarkText: 'Meal Planner',
    headlineTop: 'Meal Planner',
    headlineBottom: '& Recipe Studio',
    mockup: '/assets/hero/mockup-meal.webp',
    mockupAlt: 'Maloxie Meal Planner dual iPhone mockup showing recipes and meal studio',
  },
  workout: {
    bgFrom: '#210c05',
    bgMid: '#9a3810',
    bgTo: '#070403',
    glow: 'rgba(234, 88, 12, 0.38)',
    glowStrong: 'rgba(251, 146, 60, 0.46)',
    accent: '#fdba74',
    borderActive: 'rgba(251, 146, 60, 0.82)',
    watermarkText: 'Workout Log',
    headlineTop: 'Workout Log',
    headlineBottom: '& Crystal Ball',
    mockup: '/assets/hero/mockup-workout.webp',
    mockupAlt: 'Maloxie Workout Log dual iPhone mockup showing volume telemetry and Crystal Ball AI',
  },
};

// Depth-layered orbiting bokeh pieces (echoing the floating beans/leaves/lemons in the Glacé video)
const ORBIT_PIECES = [
  { top: '12%', left: '11%', size: 54, rot: -16, blur: 1.8, opacity: 0.36, burstX: '140px', burstY: '120px', dx: '8px', dy: '-16px', dur: '7.8s', delay: '0ms' },
  { top: '20%', left: '34%', size: 32, rot: 22, blur: 3.2, opacity: 0.22, burstX: '60px', burstY: '90px', dx: '-6px', dy: '-12px', dur: '8.6s', delay: '60ms' },
  { top: '69%', left: '24%', size: 44, rot: 14, blur: 2.2, opacity: 0.3, burstX: '105px', burstY: '-60px', dx: '7px', dy: '-14px', dur: '9.2s', delay: '100ms' },
  { top: '11%', left: '66%', size: 48, rot: 18, blur: 1.5, opacity: 0.34, burstX: '-100px', burstY: '110px', dx: '-8px', dy: '-15px', dur: '8.1s', delay: '40ms' },
  { top: '27%', left: '84%', size: 62, rot: -12, blur: 2.6, opacity: 0.28, burstX: '-160px', burstY: '80px', dx: '9px', dy: '-18px', dur: '9.6s', delay: '80ms' },
  { top: '74%', left: '62%', size: 38, rot: -20, blur: 2.8, opacity: 0.24, burstX: '-70px', burstY: '-90px', dx: '-5px', dy: '-12px', dur: '7.4s', delay: '120ms' },
];

const AMBIENT_SPECKS = [
  { top: '17%', left: '8%', size: 10, delay: '0s', duration: '9s' },
  { top: '32%', left: '21%', size: 6, delay: '1.2s', duration: '11s' },
  { top: '76%', left: '12%', size: 9, delay: '2.4s', duration: '10s' },
  { top: '18%', left: '78%', size: 10, delay: '0.8s', duration: '12s' },
  { top: '40%', left: '91%', size: 7, delay: '2.8s', duration: '9.5s' },
  { top: '81%', left: '84%', size: 8, delay: '1.7s', duration: '11.5s' },
];

interface InteractiveAppShowcaseHeroProps {
  products: MaloxieProduct[];
  ownedIds: Set<string>;
  bagIds: string[];
  onSelectProduct: (product: MaloxieProduct) => void;
  onAddToBag: (productId: string) => void;
  onOpenBag: () => void;
  onOpenLibrary: () => void;
}

export function InteractiveAppShowcaseHero({
  products,
  ownedIds,
  bagIds,
  onSelectProduct,
  onAddToBag,
  onOpenBag,
  onOpenLibrary,
}: InteractiveAppShowcaseHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const watermarkParallaxRef = useRef<HTMLDivElement | null>(null);
  const orbitParallaxRef = useRef<HTMLDivElement | null>(null);
  const phoneParallaxRef = useRef<HTMLDivElement | null>(null);
  const parallaxTargetRef = useRef({ x: 0, y: 0 });
  const parallaxCurrentRef = useRef({ x: 0, y: 0 });
  const parallaxRafRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [activeId, setActiveId] = useState<string>(() => {
    const firstValid = products.find((p) => p.id in APP_HERO_THEMES) ?? products[0];
    return firstValid?.id ?? 'forge';
  });
  const [direction, setDirection] = useState<1 | -1>(1);
  const [switchTick, setSwitchTick] = useState(0);

  // Preload all 6 compact dual-iPhone mockups (~277 KB total) so switching is instant.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    products.forEach((product) => {
      const theme = APP_HERO_THEMES[product.id];
      if (!theme) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = theme.mockup;
    });
  }, [products]);

  // Smooth rAF lerp parallax loop for Glacé-like 3D stage depth (zero React re-renders!)
  const runParallaxLoop = useCallback(() => {
    const target = parallaxTargetRef.current;
    const current = parallaxCurrentRef.current;
    const dx = target.x - current.x;
    const dy = target.y - current.y;
    current.x += dx * 0.085;
    current.y += dy * 0.085;

    if (watermarkParallaxRef.current) {
      watermarkParallaxRef.current.style.transform = `translate3d(${current.x * -22}px, ${current.y * -10}px, 0)`;
    }
    if (orbitParallaxRef.current) {
      orbitParallaxRef.current.style.transform = `translate3d(${current.x * 26}px, ${current.y * 18}px, 0)`;
    }
    if (phoneParallaxRef.current) {
      phoneParallaxRef.current.style.transform = `translate3d(${current.x * 12}px, ${current.y * 9}px, 0)`;
    }

    if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) {
      parallaxRafRef.current = window.requestAnimationFrame(runParallaxLoop);
    } else {
      parallaxRafRef.current = null;
    }
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      parallaxTargetRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      parallaxTargetRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!parallaxRafRef.current) {
        parallaxRafRef.current = window.requestAnimationFrame(runParallaxLoop);
      }
    },
    [prefersReducedMotion, runParallaxLoop]
  );

  const handlePointerLeave = useCallback(() => {
    if (prefersReducedMotion) return;
    parallaxTargetRef.current.x = 0;
    parallaxTargetRef.current.y = 0;
    if (!parallaxRafRef.current) {
      parallaxRafRef.current = window.requestAnimationFrame(runParallaxLoop);
    }
  }, [prefersReducedMotion, runParallaxLoop]);

  useEffect(() => {
    return () => {
      if (parallaxRafRef.current) window.cancelAnimationFrame(parallaxRafRef.current);
    };
  }, []);

  const activeProduct = products.find((p) => p.id === activeId) ?? products[0];
  if (!activeProduct) return null;

  const activeTheme = APP_HERO_THEMES[activeProduct.id] ?? APP_HERO_THEMES.forge;
  const activeIndex = products.findIndex((p) => p.id === activeProduct.id);
  const isOwned = hasAccessToProduct(activeProduct.id, ownedIds);
  const inBag = bagIds.includes(activeProduct.id);
  const discountPercent = getDiscountPercent(activeProduct.price, activeProduct.originalPrice);

  const selectApp = (nextId: string) => {
    if (nextId === activeId) return;
    const nextIdx = products.findIndex((p) => p.id === nextId);
    setDirection(nextIdx >= activeIndex ? 1 : -1);
    setActiveId(nextId);
    setSwitchTick((prev) => prev + 1);
  };

  const stepApp = (delta: 1 | -1) => {
    const next = products[(activeIndex + delta + products.length) % products.length];
    if (next) selectApp(next.id);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepApp(dx < 0 ? 1 : -1);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      stepApp(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      stepApp(-1);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive Maloxie app showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full overflow-hidden py-5 sm:py-14 lg:min-h-[700px] lg:py-24 outline-none focus-visible:ring-1 focus-visible:ring-white/30"
      style={{ backgroundColor: activeTheme.bgTo }}
    >
      {/* Crossfading theme-colored studio backdrop layers (velvety 850ms ease) */}
      {products.map((product) => {
        const theme = APP_HERO_THEMES[product.id];
        if (!theme) return null;
        const isCurrent = product.id === activeProduct.id;
        return (
          <div
            key={product.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              opacity: isCurrent ? 1 : 0,
              background: `radial-gradient(ellipse 68% 78% at 50% 52%, ${theme.bgMid} 0%, ${theme.bgFrom} 48%, ${theme.bgTo} 100%)`,
            }}
          />
        );
      })}

      {/* Subtle top & bottom obsidian vignette blending smoothly into surrounding sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,6,0.72)_0%,transparent_18%,transparent_80%,rgba(5,5,6,0.92)_100%)]"
      />

      {/* Ambient luminous specks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {AMBIENT_SPECKS.map((speck, idx) => (
          <span
            key={idx}
            className="maloxie-hero-speck absolute rounded-full transition-colors duration-[800ms]"
            style={{
              top: speck.top,
              left: speck.left,
              width: speck.size,
              height: speck.size,
              background: `radial-gradient(circle, ${activeTheme.accent} 0%, transparent 72%)`,
              opacity: 0.3,
              animationDelay: speck.delay,
              animationDuration: speck.duration,
            }}
          />
        ))}
      </div>

      {/* Depth-layered orbiting blurred app-icon bokeh (echoes coffee beans / matcha leaves / lemon slices in video) */}
      <div
        ref={orbitParallaxRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] hidden overflow-hidden will-change-transform sm:block"
      >
        <div key={`orbit-${activeProduct.id}-${switchTick}`} className="relative h-full w-full">
          {ORBIT_PIECES.map((piece, idx) => (
            <div
              key={idx}
              className="maloxie-hero-orbit-burst absolute"
              style={
                {
                  top: piece.top,
                  left: piece.left,
                  width: piece.size,
                  height: piece.size,
                  '--orbit-rot': `${piece.rot}deg`,
                  '--orbit-opacity': piece.opacity,
                  '--burst-x': piece.burstX,
                  '--burst-y': piece.burstY,
                  animationDelay: piece.delay,
                } as CSSProperties
              }
            >
              <div
                className="maloxie-hero-orbit-drift h-full w-full"
                style={
                  {
                    '--orbit-rot': `${piece.rot}deg`,
                    '--orbit-dx': piece.dx,
                    '--orbit-dy': piece.dy,
                    '--orbit-dur': piece.dur,
                  } as CSSProperties
                }
              >
                <img
                  src={activeProduct.icon}
                  alt=""
                  decoding="async"
                  className="h-full w-full rounded-[22%] object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
                  style={{ filter: `blur(${piece.blur}px) saturate(1.15)` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Giant overlapping directional background typography spanning behind the floating iPhones */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[136px] z-[1] flex -translate-y-1/2 items-center justify-center overflow-hidden select-none px-4 sm:top-[220px] lg:top-1/2"
      >
        <div ref={watermarkParallaxRef} className="relative flex w-full items-center justify-center will-change-transform">
          {products.map((product, idx) => {
            const theme = APP_HERO_THEMES[product.id];
            if (!theme) return null;
            const isCurrent = product.id === activeProduct.id;
            const isBefore = idx < activeIndex;
            const offsetX = isCurrent ? 0 : isBefore ? -70 : 70;

            return (
              <p
                key={`wm-${product.id}`}
                className="font-display text-[clamp(3.2rem,12.5vw,11.75rem)] font-medium leading-none tracking-[-0.03em] text-white/[0.085] whitespace-nowrap will-change-[transform,opacity]"
                style={{
                  position: isCurrent ? 'relative' : 'absolute',
                  opacity: isCurrent ? 1 : 0,
                  transform: prefersReducedMotion
                    ? 'none'
                    : `translate3d(${offsetX}px, 0, 0) scale(${isCurrent ? 1 : 0.94})`,
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'transform 860ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {theme.watermarkText}
              </p>
            );
          })}
        </div>
      </div>

      {/* Main symmetric 3-column Glacé hero grid */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-3.5 px-4 sm:gap-8 sm:px-10 lg:grid-cols-12 lg:gap-6">
        {/* Left Column: Staggered line-by-line editorial entrance */}
        <div
          key={`left-${activeProduct.id}`}
          className="order-2 flex flex-col items-start gap-2.5 sm:gap-5 lg:order-1 lg:col-span-4"
        >
          <div className="space-y-1.5 sm:space-y-3">
            <p
              className="maloxie-hero-copy-line font-mono text-[10px] font-medium tracking-[0.14em] uppercase sm:text-[11px]"
              style={{ color: activeTheme.accent, animationDelay: '0ms' }}
            >
              {activeProduct.categoryLabel}
            </p>
            <h2 className="font-display text-[clamp(1.38rem,5.8vw,2.65rem)] font-medium leading-[1.06] tracking-[-0.025em] text-white text-balance lg:text-[clamp(1.75rem,3.1vw,2.65rem)]">
              <span
                className="maloxie-hero-copy-line block"
                style={{ animationDelay: '55ms' }}
              >
                {activeTheme.headlineTop}
              </span>
              <span
                className="maloxie-hero-copy-line block text-white/85"
                style={{ animationDelay: '105ms' }}
              >
                {activeTheme.headlineBottom}
              </span>
            </h2>
            <p
              className="maloxie-hero-copy-line line-clamp-2 max-w-sm text-[13px] leading-snug text-white/70 sm:line-clamp-none sm:text-[15px] sm:leading-relaxed"
              style={{ animationDelay: '155ms' }}
            >
              {activeProduct.summary}
            </p>
          </div>

          <div
            className="maloxie-hero-copy-line flex flex-wrap items-baseline gap-2 tabular-nums sm:gap-2.5"
            style={{ animationDelay: '205ms' }}
          >
            <span className="font-sans text-xl font-semibold text-emerald-400 sm:text-2xl">
              {formatPrice(activeProduct.price)}
            </span>
            <span className="font-mono text-xs text-rose-400/75 line-through sm:text-sm">
              {formatPrice(activeProduct.originalPrice)}
            </span>
            {discountPercent > 0 && (
              <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-emerald-300 sm:text-[10px]">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          <div
            className="maloxie-hero-copy-line flex flex-wrap items-center gap-2.5 pt-0.5 sm:gap-3 sm:pt-1"
            style={{ animationDelay: '250ms' }}
          >
            <button
              type="button"
              onClick={() => onSelectProduct(activeProduct)}
              className="group inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/35 bg-white/[0.06] px-4 py-2 text-[11px] font-medium tracking-[0.08em] uppercase text-white backdrop-blur-sm transition-all duration-200 hover:border-white hover:bg-white hover:text-[#070709] cursor-pointer sm:min-h-[46px] sm:gap-2.5 sm:px-6 sm:py-2.5 sm:text-xs"
            >
              <span>Explore app</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            {isOwned ? (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 text-[11px] font-medium tracking-[0.06em] uppercase text-white/90 transition-colors hover:bg-white/[0.14] cursor-pointer sm:min-h-[46px] sm:py-2.5 sm:text-xs"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Owned</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (inBag ? onOpenBag() : onAddToBag(activeProduct.id))}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-[11px] font-medium tracking-[0.06em] uppercase text-white/85 transition-colors hover:border-white/45 hover:bg-white/[0.12] hover:text-white cursor-pointer sm:min-h-[46px] sm:py-2.5 sm:text-xs"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{inBag ? 'View bag' : 'Add to bag'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Center Column: Overlapping dual-layer iPhone mockup stage with velvet motion blur cross-glide */}
        <div
          className="relative order-1 flex flex-col items-center justify-center gap-2.5 sm:gap-4 lg:order-2 lg:col-span-4 lg:py-0"
          style={{ touchAction: 'pan-y' }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative flex w-full items-center justify-center">
            {/* Soft themed radial halo behind the floating iPhones */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-[210px] w-[210px] -translate-y-1/2 rounded-full blur-3xl transition-colors duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[360px] sm:w-[360px] lg:h-[430px] lg:w-[430px]"
              style={{ backgroundColor: activeTheme.glowStrong }}
            />
            {/* Breathing grounded shadow beneath the levitating phones */}
            <div
              aria-hidden="true"
              className="maloxie-hero-shadow-breath pointer-events-none absolute bottom-1 left-1/2 h-8 w-[68%] rounded-full bg-black/70 blur-2xl sm:h-10 sm:w-[72%]"
            />

            {/* Mobile left/right quick-switch chevrons */}
            <button
              type="button"
              onClick={() => stepApp(-1)}
              aria-label="Previous app"
              className="absolute left-0 top-1/2 z-20 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 backdrop-blur-md transition-colors active:scale-95 hover:border-white/40 hover:bg-black/60 sm:h-10 sm:w-10 lg:hidden"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => stepApp(1)}
              aria-label="Next app"
              className="absolute right-0 top-1/2 z-20 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 backdrop-blur-md transition-colors active:scale-95 hover:border-white/40 hover:bg-black/60 sm:h-10 sm:w-10 lg:hidden"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>

            <div ref={phoneParallaxRef} className="relative flex w-full items-center justify-center will-change-transform px-8 lg:px-0">
              <button
                type="button"
                onClick={() => onSelectProduct(activeProduct)}
                aria-label={`Open ${activeProduct.name} walkthrough`}
                className="group relative flex h-[235px] w-full max-w-[260px] cursor-pointer items-center justify-center rounded-3xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:h-[360px] sm:max-w-[360px] lg:h-[540px] lg:max-w-[420px]"
              >
                <div className="maloxie-hero-phone-float relative h-full w-full">
                  {products.map((product, idx) => {
                    const theme = APP_HERO_THEMES[product.id];
                    if (!theme) return null;
                    const isCurrent = product.id === activeProduct.id;
                    const isEarlier = idx < activeIndex;
                    const exitShiftX = isEarlier ? -58 : 58;
                    const exitRotate = isEarlier ? -4.5 : 4.5;
                    const exitY = direction === 1 ? (isEarlier ? 42 : -22) : isEarlier ? -22 : 42;

                    return (
                      <img
                        key={product.id}
                        src={theme.mockup}
                        alt={isCurrent ? theme.mockupAlt : ''}
                        aria-hidden={!isCurrent}
                        decoding="async"
                        fetchPriority={isCurrent ? 'high' : 'low'}
                        className={`pointer-events-none absolute inset-0 m-auto h-auto max-h-full w-auto max-w-[94%] object-contain drop-shadow-[0_34px_64px_rgba(0,0,0,0.75)] ${
                          isCurrent ? 'will-change-[transform,opacity]' : ''
                        }`}
                        style={{
                          opacity: isCurrent ? 1 : 0,
                          transform: prefersReducedMotion
                            ? 'none'
                            : isCurrent
                              ? 'translate3d(0, 0, 0) scale(1) rotate(0deg)'
                              : `translate3d(${exitShiftX}px, ${exitY}px, 0) scale(0.84) rotate(${exitRotate}deg)`,
                          zIndex: isCurrent ? 2 : 1,
                          transition: prefersReducedMotion
                            ? 'opacity 200ms ease'
                            : isCurrent
                              ? 'transform 760ms cubic-bezier(0.22, 1.08, 0.36, 1), opacity 520ms cubic-bezier(0.22, 1, 0.36, 1)'
                              : 'transform 620ms cubic-bezier(0.32, 0, 0.67, 0), opacity 420ms ease-out',
                        }}
                      />
                    );
                  })}
                </div>
              </button>
            </div>
          </div>

          {/* Mobile/tablet inline 6-app switcher strip right below the phones (fits cleanly inside viewport) */}
          <div
            role="tablist"
            aria-label="Switch Maloxie app"
            className="relative z-20 grid w-full max-w-[380px] grid-cols-6 gap-1.5 sm:max-w-[420px] sm:gap-2 lg:hidden"
          >
            {products.map((product) => {
              const isSelected = product.id === activeProduct.id;
              const theme = APP_HERO_THEMES[product.id] ?? APP_HERO_THEMES.forge;
              return (
                <button
                  key={`mobile-tab-${product.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Preview ${product.name}`}
                  onClick={() => selectApp(product.id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-1 py-1.5 backdrop-blur-md transition-[transform,background-color,border-color,box-shadow] duration-300 cursor-pointer sm:p-2 ${
                    isSelected
                      ? 'bg-white/[0.16] -translate-y-0.5 scale-[1.04]'
                      : 'border-white/[0.12] bg-white/[0.04] active:scale-95'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: theme.borderActive,
                          boxShadow: `0 10px 24px -6px ${theme.glowStrong}`,
                        }
                      : undefined
                  }
                >
                  <img
                    src={product.icon}
                    alt=""
                    loading="eager"
                    decoding="async"
                    className={`h-7 w-7 object-contain sm:h-9 sm:w-9 ${
                      isSelected ? 'opacity-100' : 'opacity-65'
                    }`}
                  />
                  <span
                    className={`max-w-full truncate font-sans text-[9px] font-medium leading-none tracking-[0.01em] sm:text-[10px] ${
                      isSelected ? 'text-white' : 'text-white/55'
                    }`}
                  >
                    {product.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Desktop editorial kicker + tactile clickable app icon thumbnail switcher */}
        <div className="order-3 hidden flex-col items-start gap-6 lg:flex lg:col-span-4 lg:items-end lg:text-right">
          <div className="space-y-2">
            <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-white sm:text-[22px]">
              Focused, Offline-Ready
            </h3>
            <p className="max-w-xs text-[13px] leading-relaxed text-white/62 lg:ml-auto">
              Six quiet apps built for real momentum. Tap any icon below to switch the preview.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose a Maloxie app to preview"
            className="grid w-full max-w-[340px] grid-cols-3 gap-2.5 sm:gap-3"
          >
            {products.map((product) => {
              const isSelected = product.id === activeProduct.id;
              const theme = APP_HERO_THEMES[product.id] ?? APP_HERO_THEMES.forge;
              return (
                <button
                  key={product.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectApp(product.id)}
                  className={`group relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 backdrop-blur-md transition-[transform,background-color,border-color,box-shadow] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer sm:p-3 ${
                    isSelected
                      ? 'bg-white/[0.14] -translate-y-1.5 scale-[1.045]'
                      : 'border-white/[0.12] bg-white/[0.04] hover:border-white/[0.3] hover:bg-white/[0.09] hover:-translate-y-0.5'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: theme.borderActive,
                          boxShadow: `0 16px 34px -8px ${theme.glowStrong}, inset 0 1px 0 rgba(255,255,255,0.28)`,
                        }
                      : undefined
                  }
                >
                  <img
                    src={product.icon}
                    alt={`${product.name} icon`}
                    loading="eager"
                    decoding="async"
                    className={`h-12 w-12 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)] transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1.15,0.36,1)] sm:h-14 sm:w-14 ${
                      isSelected
                        ? 'scale-110 -translate-y-0.5'
                        : 'opacity-78 group-hover:opacity-100 group-hover:scale-105'
                    }`}
                  />
                  <span
                    className={`font-sans text-[11px] font-medium tracking-[0.02em] transition-colors duration-300 ${
                      isSelected ? 'text-white' : 'text-white/58 group-hover:text-white/92'
                    }`}
                  >
                    {product.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
