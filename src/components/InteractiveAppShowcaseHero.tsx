import { useEffect, useState } from 'react';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { formatPrice, getDiscountPercent, type MaloxieProduct } from '../data/content';
import { hasAccessToProduct } from '../lib/store';

interface AppHeroTheme {
  bgFrom: string;
  bgMid: string;
  bgTo: string;
  glow: string;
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
    bgFrom: '#101215',
    bgMid: '#24292f',
    bgTo: '#050506',
    glow: 'rgba(226, 232, 240, 0.22)',
    accent: '#e2e8f0',
    borderActive: 'rgba(226, 232, 240, 0.62)',
    watermarkText: 'Maloxie Forge',
    headlineTop: 'Maloxie Forge',
    headlineBottom: '& All Five Apps',
    mockup: '/assets/hero/mockup-forge.webp',
    mockupAlt: 'Maloxie Forge dual iPhone mockup showing the unified workspace',
  },
  habit: {
    bgFrom: '#110824',
    bgMid: '#3a2078',
    bgTo: '#050408',
    glow: 'rgba(139, 92, 246, 0.34)',
    accent: '#c4b5fd',
    borderActive: 'rgba(167, 139, 250, 0.72)',
    watermarkText: 'Habit Tracker',
    headlineTop: 'Habit Tracker',
    headlineBottom: '& Freeze Streaks',
    mockup: '/assets/hero/mockup-habit.webp',
    mockupAlt: 'Maloxie Habit Tracker dual iPhone mockup showing daily habits and 16-week heatmap',
  },
  body: {
    bgFrom: '#061127',
    bgMid: '#184296',
    bgTo: '#04060c',
    glow: 'rgba(59, 130, 246, 0.34)',
    accent: '#93c5fd',
    borderActive: 'rgba(96, 165, 250, 0.72)',
    watermarkText: 'Body Progress',
    headlineTop: 'Body Progress',
    headlineBottom: '& Photo Trends',
    mockup: '/assets/hero/mockup-body.webp',
    mockupAlt: 'Maloxie Body Progress dual iPhone mockup showing transformation goals and trends',
  },
  study: {
    bgFrom: '#1c060b',
    bgMid: '#681425',
    bgTo: '#060304',
    glow: 'rgba(225, 29, 72, 0.30)',
    accent: '#fda4af',
    borderActive: 'rgba(251, 113, 133, 0.72)',
    watermarkText: 'Study Planner',
    headlineTop: 'Study Planner',
    headlineBottom: '& Focus Blocks',
    mockup: '/assets/hero/mockup-study.webp',
    mockupAlt: 'Maloxie Study Planner dual iPhone mockup showing daily study board and deep work intro',
  },
  meal: {
    bgFrom: '#180f09',
    bgMid: '#58371e',
    bgTo: '#070503',
    glow: 'rgba(214, 158, 102, 0.28)',
    accent: '#e2c09a',
    borderActive: 'rgba(214, 158, 102, 0.72)',
    watermarkText: 'Meal Planner',
    headlineTop: 'Meal Planner',
    headlineBottom: '& Recipe Studio',
    mockup: '/assets/hero/mockup-meal.webp',
    mockupAlt: 'Maloxie Meal Planner dual iPhone mockup showing recipes and meal studio',
  },
  workout: {
    bgFrom: '#1c0a04',
    bgMid: '#84300c',
    bgTo: '#070403',
    glow: 'rgba(234, 88, 12, 0.34)',
    accent: '#fdba74',
    borderActive: 'rgba(251, 146, 60, 0.75)',
    watermarkText: 'Workout Log',
    headlineTop: 'Workout Log',
    headlineBottom: '& Crystal Ball',
    mockup: '/assets/hero/mockup-workout.webp',
    mockupAlt: 'Maloxie Workout Log dual iPhone mockup showing volume telemetry and Crystal Ball AI',
  },
};

const AMBIENT_SPECKS = [
  { top: '14%', left: '7%', size: 12, delay: '0s', duration: '9s' },
  { top: '26%', left: '22%', size: 8, delay: '1.2s', duration: '11s' },
  { top: '72%', left: '13%', size: 10, delay: '2.4s', duration: '10s' },
  { top: '16%', left: '78%', size: 11, delay: '0.8s', duration: '12s' },
  { top: '34%', left: '89%', size: 7, delay: '2.8s', duration: '9.5s' },
  { top: '78%', left: '84%', size: 9, delay: '1.7s', duration: '11.5s' },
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
  const [activeId, setActiveId] = useState<string>(() => {
    const firstValid = products.find((p) => p.id in APP_HERO_THEMES) ?? products[0];
    return firstValid?.id ?? 'forge';
  });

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

  const activeProduct = products.find((p) => p.id === activeId) ?? products[0];
  if (!activeProduct) return null;

  const activeTheme = APP_HERO_THEMES[activeProduct.id] ?? APP_HERO_THEMES.forge;
  const activeIndex = products.findIndex((p) => p.id === activeProduct.id);
  const isOwned = hasAccessToProduct(activeProduct.id, ownedIds);
  const inBag = bagIds.includes(activeProduct.id);
  const discountPercent = getDiscountPercent(activeProduct.price, activeProduct.originalPrice);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = products[(activeIndex + 1) % products.length];
      if (next) setActiveId(next.id);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = products[(activeIndex - 1 + products.length) % products.length];
      if (prev) setActiveId(prev.id);
    }
  };

  return (
    <section
      aria-label="Interactive Maloxie app showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative w-full overflow-hidden border-y border-white/[0.08] py-14 outline-none focus-visible:ring-1 focus-visible:ring-white/30 sm:py-20 lg:min-h-[680px] lg:py-24"
      style={{ backgroundColor: activeTheme.bgTo }}
    >
      {/* Crossfading theme-colored studio backdrop layers */}
      {products.map((product) => {
        const theme = APP_HERO_THEMES[product.id];
        if (!theme) return null;
        const isCurrent = product.id === activeProduct.id;
        return (
          <div
            key={product.id}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out ${
              isCurrent ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background: `radial-gradient(ellipse 68% 78% at 50% 52%, ${theme.bgMid} 0%, ${theme.bgFrom} 48%, ${theme.bgTo} 100%)`,
            }}
          />
        );
      })}

      {/* Subtle top & bottom obsidian vignette blending into surrounding sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,6,0.72)_0%,transparent_18%,transparent_80%,rgba(5,5,6,0.88)_100%)]"
      />

      {/* Subtle floating luminous theme specks (Glacé ambient depth) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {AMBIENT_SPECKS.map((speck, idx) => (
          <span
            key={idx}
            className="maloxie-hero-speck absolute rounded-full transition-colors duration-700"
            style={{
              top: speck.top,
              left: speck.left,
              width: speck.size,
              height: speck.size,
              background: `radial-gradient(circle, ${activeTheme.accent} 0%, transparent 72%)`,
              opacity: 0.28,
              animationDelay: speck.delay,
              animationDuration: speck.duration,
            }}
          />
        ))}
      </div>

      {/* Giant watermarked display typography spanning horizontally behind the floating iPhones */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-[1] flex -translate-y-1/2 justify-center overflow-hidden select-none px-4"
      >
        <p
          key={`wm-${activeProduct.id}`}
          className="maloxie-hero-watermark font-display text-[clamp(3.2rem,12.5vw,12rem)] font-medium leading-none tracking-[-0.03em] text-white/[0.08] whitespace-nowrap"
        >
          {activeTheme.watermarkText}
        </p>
      </div>

      {/* Main symmetric 3-column Glacé hero grid */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-10 lg:grid-cols-12 lg:gap-6">
        {/* Left Column: Active app headline, description, sale price & actions */}
        <div
          key={`left-${activeProduct.id}`}
          className="maloxie-hero-copy order-2 flex flex-col items-start gap-5 lg:order-1 lg:col-span-4"
        >
          <div className="space-y-3">
            <p
              className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase transition-colors duration-500"
              style={{ color: activeTheme.accent }}
            >
              {activeProduct.categoryLabel}
            </p>
            <h2 className="font-display text-[clamp(1.75rem,3.1vw,2.65rem)] font-medium leading-[1.08] tracking-[-0.025em] text-white text-balance">
              <span className="block">{activeTheme.headlineTop}</span>
              <span className="block text-white/85">{activeTheme.headlineBottom}</span>
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-white/68 sm:text-[15px]">
              {activeProduct.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
            <span className="font-sans text-2xl font-semibold text-emerald-400">
              {formatPrice(activeProduct.price)}
            </span>
            <span className="font-mono text-sm text-rose-400/75 line-through">
              {formatPrice(activeProduct.originalPrice)}
            </span>
            {discountPercent > 0 && (
              <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onSelectProduct(activeProduct)}
              className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-white/35 bg-white/[0.06] px-6 py-2.5 text-xs font-medium tracking-[0.08em] uppercase text-white backdrop-blur-sm transition-all duration-200 hover:border-white hover:bg-white hover:text-[#070709] cursor-pointer"
            >
              <span>Explore app</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            {isOwned ? (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs font-medium tracking-[0.06em] uppercase text-white/90 transition-colors hover:bg-white/[0.14] cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Owned</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (inBag ? onOpenBag() : onAddToBag(activeProduct.id))}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2.5 text-xs font-medium tracking-[0.06em] uppercase text-white/85 transition-colors hover:border-white/45 hover:bg-white/[0.12] hover:text-white cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{inBag ? 'View bag' : 'Add to bag'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Center Column: Floating Dual-iPhone Mockup Stage */}
        <div className="relative order-1 flex items-center justify-center py-2 lg:order-2 lg:col-span-4 lg:py-0">
          {/* Soft themed radial halo behind the floating iPhones */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-[320px] w-[320px] -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700 sm:h-[420px] sm:w-[420px]"
            style={{ backgroundColor: activeTheme.glow }}
          />
          {/* Subtle grounded shadow beneath the floating phones */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1/2 h-10 w-[72%] -translate-x-1/2 rounded-full bg-black/65 blur-2xl"
          />

          <button
            type="button"
            onClick={() => onSelectProduct(activeProduct)}
            aria-label={`Open ${activeProduct.name} walkthrough`}
            className="group relative flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-3xl"
          >
            <img
              key={`mockup-${activeProduct.id}`}
              src={activeTheme.mockup}
              alt={activeTheme.mockupAlt}
              decoding="async"
              fetchPriority="high"
              className="maloxie-hero-mockup-pop relative z-10 h-auto max-h-[380px] w-auto max-w-[92%] object-contain drop-shadow-[0_32px_60px_rgba(0,0,0,0.72)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02] sm:max-h-[460px] lg:max-h-[540px] lg:max-w-full"
            />
          </button>
        </div>

        {/* Right Column: Editorial kicker + clickable app icon thumbnail switcher */}
        <div className="order-3 flex flex-col items-start gap-6 lg:col-span-4 lg:items-end lg:text-right">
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
                  onClick={() => setActiveId(product.id)}
                  className={`group relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 backdrop-blur-md transition-all duration-300 cursor-pointer sm:p-3 ${
                    isSelected
                      ? 'bg-white/[0.13] -translate-y-1 scale-[1.03] shadow-[0_14px_34px_rgba(0,0,0,0.48)]'
                      : 'border-white/[0.12] bg-white/[0.04] hover:border-white/[0.28] hover:bg-white/[0.09] hover:-translate-y-0.5'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: theme.borderActive,
                          boxShadow: `0 12px 30px -8px ${theme.glow}, inset 0 1px 0 rgba(255,255,255,0.22)`,
                        }
                      : undefined
                  }
                >
                  <img
                    src={product.icon}
                    alt={`${product.name} icon`}
                    loading="eager"
                    decoding="async"
                    className={`h-12 w-12 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)] transition-transform duration-300 sm:h-14 sm:w-14 ${
                      isSelected ? 'scale-105' : 'opacity-80 group-hover:opacity-100 group-hover:scale-105'
                    }`}
                  />
                  <span
                    className={`font-sans text-[11px] font-medium tracking-[0.02em] transition-colors ${
                      isSelected ? 'text-white' : 'text-white/60 group-hover:text-white/90'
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
