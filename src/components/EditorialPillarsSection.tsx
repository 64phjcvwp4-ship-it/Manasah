import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles, X } from 'lucide-react';
import type { MaloxieProduct } from '../data/content';

interface EditorialPhoto {
  src: string;
  alt: string;
  objectPosition: string;
  suggestedProductId: string;
  suggestionReason: string;
  story: string;
}

interface EditorialPillar {
  id: string;
  index: string;
  label: string;
  primary: EditorialPhoto;
  secondary: EditorialPhoto;
}

const EDITORIAL_PILLARS: EditorialPillar[] = [
  {
    id: 'philosophy',
    index: '01',
    label: 'Our Philosophy',
    primary: {
      src: '/assets/editorial/editorial-philosophy.webp',
      alt: 'Balcony workspace overlooking a calm ocean with laptop, tablet, notebook, and coffee mug',
      objectPosition: 'center 62%',
      suggestedProductId: 'habit',
      suggestionReason: 'Build quiet daily streaks, protect rest days with freeze tokens, and keep routines steady.',
      story:
        'Great systems remove noise before adding ambition. Maloxie is designed around calm, single-purpose spaces that help you show up each day without drowning in clutter.',
    },
    secondary: {
      src: '/assets/editorial/editorial-momentum.webp',
      alt: 'Motion-blurred runner striding forward on an outdoor court',
      objectPosition: 'center 38%',
      suggestedProductId: 'forge',
      suggestionReason: 'Prefer every habit, workout, meal, study, and body tool in one calm standalone app.',
      story:
        'Small choices repeated daily quietly compound into momentum. Keep your rhythm light when energy dips, and push forward when the week opens up.',
    },
  },
  {
    id: 'focus',
    index: '02',
    label: 'Deep Focus',
    primary: {
      src: '/assets/editorial/editorial-focus.webp',
      alt: 'Minimal desk lamp illuminating a laptop with study notes and a coffee mug in a quiet dark room',
      objectPosition: 'center 52%',
      suggestedProductId: 'study',
      suggestionReason: 'Organize subjects, timed study blocks, and exam prep inside a distraction-free workspace.',
      story:
        'Focused hours outperform scattered marathons. Whether preparing for exams or finishing deep coursework, clear sessions turn late-night effort into calm progress.',
    },
    secondary: {
      src: '/assets/editorial/editorial-philosophy.webp',
      alt: 'Sunny ocean balcony desk setup with open notebook and pen ready for planning',
      objectPosition: 'center 65%',
      suggestedProductId: 'habit',
      suggestionReason: 'Pair study sessions with daily focus timers and gentle consistency reminders.',
      story:
        'Clear desks create clear thinking. Plan tomorrow in five calm minutes so every morning begins with intention instead of guesswork.',
    },
  },
  {
    id: 'nutrition',
    index: '03',
    label: 'Nutrition & Routine',
    primary: {
      src: '/assets/editorial/editorial-nutrition.webp',
      alt: 'Morning breakfast bowl topped with berries, kiwi, banana, and granola beside iced coffee, laptop, and an open book',
      objectPosition: 'center 58%',
      suggestedProductId: 'meal',
      suggestionReason: 'Plan balanced meals, weekly grocery lists, and everyday fuel without rigid guesswork.',
      story:
        'Energy starts long before the first meeting or workout. Simple, repeatable meals keep mornings effortless and support steady focus throughout the day.',
    },
    secondary: {
      src: '/assets/editorial/editorial-momentum.webp',
      alt: 'Motion-blurred runner moving with steady forward stride',
      objectPosition: 'center 38%',
      suggestedProductId: 'body',
      suggestionReason: 'Track how consistent habits and fueling translate into long-term body progress.',
      story:
        'Fueling well shows up in how you feel, recover, and move. Quiet weekly check-ins reveal real trends without obsessing over single days.',
    },
  },
  {
    id: 'training',
    index: '04',
    label: 'Training & Discipline',
    primary: {
      src: '/assets/editorial/editorial-training.webp',
      alt: 'Sunlit modern gym with floor-to-ceiling windows overlooking palm trees and strength training machines',
      objectPosition: 'center 56%',
      suggestedProductId: 'workout',
      suggestionReason: 'Log sets, weights, volume charts, and progressive overload across every training block.',
      story:
        'Strength grows through patient repetition. Track every session cleanly so you can walk into the gym knowing exactly what comes next.',
    },
    secondary: {
      src: '/assets/editorial/editorial-recovery.webp',
      alt: 'Overhead view of a swimmer cutting cleanly through a turquoise lap pool',
      objectPosition: 'center 42%',
      suggestedProductId: 'body',
      suggestionReason: 'Log measurements, check-in photos, and recovery trends across months of steady work.',
      story:
        'Real conditioning balances effort with recovery. Step back, track how your body adapts over time, and appreciate the distance you have already covered.',
    },
  },
];

interface EditorialPillarsSectionProps {
  products: MaloxieProduct[];
  prefersReducedMotion: boolean;
  onSelectProduct: (product: MaloxieProduct) => void;
  onScrollToForge: () => void;
}

export function EditorialPillarsSection({
  products,
  prefersReducedMotion,
  onSelectProduct,
  onScrollToForge,
}: EditorialPillarsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showSecondary, setShowSecondary] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [mobileOpenId, setMobileOpenId] = useState<string>(EDITORIAL_PILLARS[0].id);
  const [mobileSwappedIds, setMobileSwappedIds] = useState<Record<string, boolean>>({});

  const productById = useMemo(() => {
    const map = new Map<string, MaloxieProduct>();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  const activePillar = activeIndex !== null ? EDITORIAL_PILLARS[activeIndex] : null;
  const activePhoto = activePillar
    ? showSecondary
      ? activePillar.secondary
      : activePillar.primary
    : null;
  const insetPhoto = activePillar
    ? showSecondary
      ? activePillar.primary
      : activePillar.secondary
    : null;
  const activeSuggestedProduct = activePhoto
    ? productById.get(activePhoto.suggestedProductId) ?? null
    : null;
  const insetSuggestedProduct = insetPhoto
    ? productById.get(insetPhoto.suggestedProductId) ?? null
    : null;

  // Idle visual preview mirrors the reference video's initial state (column 2 softly revealed)
  const revealedColumnIndex = hoveredIndex !== null ? hoveredIndex : 1;

  const handleSelectColumn = useCallback((idx: number) => {
    setActiveIndex((prev) => {
      if (prev === idx) {
        setShowSecondary(false);
        return null;
      }
      setShowSecondary(false);
      return idx;
    });
  }, []);

  const handleCollapse = useCallback(() => {
    setActiveIndex(null);
    setShowSecondary(false);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect || !cursorRef.current) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    },
    [prefersReducedMotion]
  );

  // Close expanded view on Escape for keyboard accessibility.
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCollapse();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, handleCollapse]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="Maloxie lifestyle pillars and app recommendations"
      onPointerMove={handlePointerMove}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && !prefersReducedMotion) setCursorVisible(true);
      }}
      onPointerLeave={() => {
        setHoveredIndex(null);
        setCursorVisible(false);
      }}
      className="relative scroll-mt-20 w-full overflow-hidden border-y border-white/[0.10] bg-[#050506] text-white"
    >
      {/* Subtle custom asterisk cursor inside desktop panel view (matches reference video) */}
      {!prefersReducedMotion && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 z-40 hidden select-none text-[36px] font-light leading-none text-white mix-blend-difference transition-opacity duration-150 lg:block ${
            cursorVisible ? 'opacity-90' : 'opacity-0'
          }`}
        >
          *
        </div>
      )}

      {/* ───────────────────────────── DESKTOP (lg+) ───────────────────────────── */}
      <div className="relative hidden min-h-[680px] w-full flex-col lg:flex xl:min-h-[760px]">
        {/* Full-bleed expanded photo backdrop (fades in smoothly when a column is clicked) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            activePhoto ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {activePhoto && (
            <div
              key={`${activePillar?.id}-${showSecondary ? 'secondary' : 'primary'}`}
              className="maloxie-editorial-expand absolute inset-0 bg-[#0b0d0e]"
            >
              <img
                src={activePhoto.src}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                style={{ objectPosition: activePhoto.objectPosition }}
              />
            </div>
          )}
          {/* Measured editorial scrim maintaining strong contrast over bright sky/gym frames */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/74 via-black/42 to-black/88" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_75%_20%,rgba(5,5,6,0.52),transparent_70%)]" />
        </div>

        {/* Column-confined vertical reveal strips spanning full section height (overview mode) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-0 grid grid-cols-4 transition-opacity duration-300 ${
            activeIndex === null ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {EDITORIAL_PILLARS.map((pillar, idx) => {
            const isPreviewed = activeIndex === null && revealedColumnIndex === idx;
            return (
              <div key={pillar.id} className="relative h-full w-full overflow-hidden">
                <div
                  className={`absolute inset-0 bg-[#0d1012] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isPreviewed ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <img
                    src={pillar.primary.src}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isPreviewed ? 'scale-100' : 'scale-[1.06]'
                    }`}
                    style={{ objectPosition: pillar.primary.objectPosition }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/72 via-black/26 to-black/88" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Continuous 4-column hairline architectural grid overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 grid grid-cols-4"
        >
          <div className="border-r border-white/[0.11]" />
          <div className="border-r border-white/[0.11]" />
          <div className="border-r border-white/[0.11]" />
          <div />
        </div>

        {/* Top editorial row mirroring Visionary reference composition */}
        <div className="relative z-20 grid grid-cols-4 pt-9 xl:pt-11">
          {/* Col 1: Brand mark */}
          <div className="px-7 xl:px-10">
            <div className="inline-flex items-center gap-2 text-white/90">
              <Sparkles className="h-3.5 w-3.5 text-white/75" aria-hidden="true" />
              <span className="font-sans text-[13px] font-medium tracking-[0.04em]">
                Maloxie
              </span>
            </div>
          </div>

          {/* Col 2: Quiet two-line tagline */}
          <div className="px-7 xl:px-10">
            <p className="max-w-[18ch] font-sans text-[13px] leading-[1.45] text-white/72">
              Where calm meets daily discipline
            </p>
          </div>

          {/* Cols 3–4: Display headline + primary CTA */}
          <div className="col-span-2 flex flex-col items-start gap-5 px-7 xl:px-10">
            <h2 className="max-w-[14ch] font-display text-[clamp(1.75rem,3.05vw,2.85rem)] font-medium leading-[1.06] tracking-[-0.025em] text-white text-balance">
              Building calm momentum, daily
            </h2>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onScrollToForge}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/45 bg-black/25 px-5 py-2 text-[11px] font-medium tracking-[0.1em] uppercase text-white backdrop-blur-sm transition-[background-color,border-color,transform] duration-200 hover:border-white hover:bg-white hover:text-[#070908] focus-visible:outline-white"
              >
                <span>Explore Forge</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {activePillar && (
                <button
                  type="button"
                  onClick={handleCollapse}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-white/80 underline underline-offset-4 decoration-white/35 transition-colors hover:text-white hover:decoration-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>All pillars</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main interactive 4-column strips */}
        <div className="relative z-20 mt-auto grid flex-1 grid-cols-4 pt-14">
          {EDITORIAL_PILLARS.map((pillar, idx) => {
            const isActive = activeIndex === idx;
            const displayProduct = productById.get(pillar.primary.suggestedProductId);

            return (
              <div
                key={pillar.id}
                onMouseEnter={() => {
                  if (activeIndex === null) setHoveredIndex(idx);
                }}
                className="relative flex flex-col justify-end"
              >
                {/* Clickable column surface covering full strip height */}
                <button
                  type="button"
                  onClick={() => handleSelectColumn(idx)}
                  aria-expanded={isActive}
                  className={`group flex h-full min-h-[340px] w-full cursor-pointer flex-col justify-end px-7 pb-9 text-left transition-opacity duration-300 focus-visible:outline-white xl:px-10 xl:pb-11 ${
                    activeIndex !== null && !isActive
                      ? 'pointer-events-none opacity-0'
                      : 'opacity-100'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums text-white/55">
                    {pillar.index}
                  </span>

                  <span className="mt-2 font-display text-[clamp(1.25rem,1.75vw,1.75rem)] font-medium leading-[1.12] tracking-[-0.02em] text-white">
                    {pillar.label}
                  </span>

                  {/* Clean unboxed suggested-app metadata */}
                  {displayProduct && (
                    <span className="mt-3.5 inline-flex items-center gap-2 text-[12px] leading-snug text-white/76 transition-colors duration-200 group-hover:text-white">
                      <img
                        src={displayProduct.icon}
                        alt=""
                        width={18}
                        height={18}
                        className="h-[18px] w-[18px] shrink-0 rounded-[4px] object-contain"
                      />
                      <span className="truncate">
                        <span className="text-white/50">Best fit</span>
                        <span className="mx-1.5 text-white/35" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-medium text-white">{displayProduct.shortName}</span>
                      </span>
                    </span>
                  )}

                  {activeIndex === null && (
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-white/52 transition-colors duration-200 group-hover:text-white/90">
                      <span>Open story</span>
                      <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  )}
                </button>
              </div>
            );
          })}

          {/* Expanded detail panel anchored cleanly across cols 3–4 bottom-right (matches video) */}
          {activePillar && activePhoto && insetPhoto && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 grid grid-cols-4 items-end">
              <div className="col-span-2" />
              <div className="pointer-events-auto col-span-2 flex flex-col items-start gap-6 px-7 pb-9 xl:px-10 xl:pb-11">
                {/* Circular inset preview thumbnail — swaps main photo on click */}
                <button
                  type="button"
                  onClick={() => setShowSecondary((prev) => !prev)}
                  title={
                    insetSuggestedProduct
                      ? `Preview ${insetSuggestedProduct.name}`
                      : 'Switch photo'
                  }
                  className="group relative flex cursor-pointer items-center gap-4 text-left focus-visible:outline-white"
                >
                  <span className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border border-white/30 bg-[#0d1012] shadow-[0_20px_50px_rgba(0,0,0,0.55)] xl:h-32 xl:w-32">
                    <img
                      src={insetPhoto.src}
                      alt={insetPhoto.alt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      style={{ objectPosition: insetPhoto.objectPosition }}
                    />
                    <span className="absolute bottom-1.5 right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/65 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="space-y-1">
                    <span className="block text-[11px] font-medium text-white/60">
                      {showSecondary ? 'Back to main photo' : 'Next photo'}
                    </span>
                    {insetSuggestedProduct && (
                      <span className="block text-[13px] font-medium text-white/92 transition-colors group-hover:text-white">
                        {insetSuggestedProduct.name}
                      </span>
                    )}
                  </span>
                </button>

                {/* Editorial story + clean unboxed app suggestion */}
                <div className="max-w-lg space-y-4">
                  <p className="text-[14px] leading-relaxed text-white/86 xl:text-[15px]">
                    {activePhoto.story}
                  </p>

                  {activeSuggestedProduct && (
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.18] pt-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={activeSuggestedProduct.icon}
                          alt=""
                          width={34}
                          height={34}
                          className="h-[34px] w-[34px] shrink-0 rounded-lg object-contain"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] text-white/58">
                            Suggested app · {activeSuggestedProduct.categoryLabel}
                          </p>
                          <p className="truncate text-[14px] font-semibold text-white">
                            {activeSuggestedProduct.name}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(activeSuggestedProduct)}
                        className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-white underline underline-offset-4 decoration-white/40 transition-colors hover:decoration-white"
                      >
                        <span>Open {activeSuggestedProduct.shortName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {activeSuggestedProduct && (
                    <p className="text-[12px] leading-relaxed text-white/62">
                      {activePhoto.suggestionReason}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={onScrollToForge}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 pt-1 text-[12px] font-medium text-white/75 transition-colors hover:text-white"
                  >
                    <span>Scroll down to explore</span>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ───────────────────────────── MOBILE / TABLET (< lg) ───────────────────────────── */}
      <div className="lg:hidden">
        <div className="space-y-4 px-5 pb-8 pt-12 sm:px-8">
          <div className="inline-flex items-center gap-2 text-white/80">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-xs font-medium">Maloxie · Where calm meets discipline</span>
          </div>

          <h2 className="font-display text-[clamp(1.6rem,6.5vw,2.4rem)] font-medium leading-[1.08] tracking-[-0.02em] text-white text-balance">
            Building calm momentum, daily
          </h2>

          <button
            type="button"
            onClick={onScrollToForge}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/40 px-5 py-2 text-xs font-medium tracking-[0.06em] uppercase text-white transition-colors hover:bg-white hover:text-[#070908]"
          >
            <span>Explore Forge</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-white/[0.11] border-t border-white/[0.11]">
          {EDITORIAL_PILLARS.map((pillar) => {
            const isOpen = mobileOpenId === pillar.id;
            const isSwapped = Boolean(mobileSwappedIds[pillar.id]);
            const currentPhoto = isSwapped ? pillar.secondary : pillar.primary;
            const altPhoto = isSwapped ? pillar.primary : pillar.secondary;
            const suggestedProduct = productById.get(currentPhoto.suggestedProductId);
            const altSuggestedProduct = productById.get(altPhoto.suggestedProductId);

            return (
              <div key={pillar.id} className="relative">
                <button
                  type="button"
                  onClick={() => setMobileOpenId(isOpen ? '' : pillar.id)}
                  aria-expanded={isOpen}
                  className="relative flex w-full cursor-pointer items-end justify-between gap-4 overflow-hidden px-5 py-6 text-left sm:px-8"
                  style={{ minHeight: isOpen ? 240 : 128 }}
                >
                  <img
                    src={currentPhoto.src}
                    alt={currentPhoto.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: currentPhoto.objectPosition }}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 transition-opacity duration-300 ${
                      isOpen
                        ? 'bg-gradient-to-t from-black/88 via-black/48 to-black/30'
                        : 'bg-gradient-to-t from-black/88 via-black/68 to-black/58'
                    }`}
                  />

                  <div className="relative z-10 min-w-0">
                    <span className="font-mono text-[11px] tabular-nums text-white/60">
                      {pillar.index}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-medium tracking-[-0.015em] text-white">
                      {pillar.label}
                    </h3>
                    {suggestedProduct && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-white/78">
                        <img
                          src={suggestedProduct.icon}
                          alt=""
                          width={16}
                          height={16}
                          className="h-4 w-4 shrink-0 rounded-[4px] object-contain"
                        />
                        <span>
                          Best fit · <span className="font-medium text-white">{suggestedProduct.shortName}</span>
                        </span>
                      </p>
                    )}
                  </div>

                  <span className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white">
                    <ArrowRight
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-5 bg-[#08090b] px-5 py-6 sm:px-8">
                    <p className="text-[14px] leading-relaxed text-white/78">
                      {currentPhoto.story}
                    </p>

                    {suggestedProduct && (
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.10] pt-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={suggestedProduct.icon}
                            alt=""
                            width={32}
                            height={32}
                            className="h-8 w-8 shrink-0 rounded-lg object-contain"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] text-white/55">Suggested app</p>
                            <p className="truncate text-sm font-semibold text-white">
                              {suggestedProduct.name}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProduct(suggestedProduct)}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-white underline underline-offset-4 decoration-white/35"
                        >
                          <span>Open {suggestedProduct.shortName}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    <p className="text-xs leading-relaxed text-white/60">
                      {currentPhoto.suggestionReason}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setMobileSwappedIds((prev) => ({
                          ...prev,
                          [pillar.id]: !prev[pillar.id],
                        }))
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 pt-1 text-left"
                    >
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/25">
                        <img
                          src={altPhoto.src}
                          alt={altPhoto.alt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                          style={{ objectPosition: altPhoto.objectPosition }}
                        />
                      </span>
                      <span className="text-xs text-white/72">
                        {isSwapped ? 'Back to main photo' : 'Swap photo'}
                        {altSuggestedProduct && (
                          <span className="block font-medium text-white">
                            See {altSuggestedProduct.name}
                          </span>
                        )}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
