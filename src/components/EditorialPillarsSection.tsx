import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles, X } from 'lucide-react';
import type { MaloxieProduct } from '../data/content';

interface EditorialPhoto {
  src: string;
  alt: string;
  objectPosition: string;
  imageFilter: string;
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
      imageFilter: 'brightness(1.06) saturate(1.08)',
      suggestedProductId: 'habit',
      suggestionReason:
        'Build quiet daily streaks, protect rest days with freeze tokens, and keep routines steady.',
      story:
        'Great systems remove noise before adding ambition. Maloxie is designed around calm, single-purpose spaces that help you show up each day without drowning in clutter.',
    },
    secondary: {
      src: '/assets/editorial/editorial-momentum.webp',
      alt: 'Motion-blurred runner striding forward on an outdoor court',
      objectPosition: 'center 38%',
      imageFilter: 'brightness(1.1) contrast(1.03) saturate(1.06)',
      suggestedProductId: 'forge',
      suggestionReason:
        'Prefer every habit, workout, meal, study, and body tool in one calm standalone app.',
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
      alt: 'Minimal desk lamp illuminating a laptop with study notes and a coffee mug in a quiet room',
      objectPosition: 'center 52%',
      imageFilter: 'brightness(1.32) contrast(1.04) saturate(1.08)',
      suggestedProductId: 'study',
      suggestionReason:
        'Organize subjects, timed study blocks, and exam prep inside a distraction-free workspace.',
      story:
        'Focused hours outperform scattered marathons. Whether preparing for exams or finishing deep coursework, clear sessions turn late-night effort into calm progress.',
    },
    secondary: {
      src: '/assets/editorial/editorial-philosophy.webp',
      alt: 'Sunny ocean balcony desk setup with open notebook and pen ready for planning',
      objectPosition: 'center 65%',
      imageFilter: 'brightness(1.06) saturate(1.08)',
      suggestedProductId: 'habit',
      suggestionReason:
        'Pair study sessions with daily focus timers and gentle consistency reminders.',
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
      imageFilter: 'brightness(1.08) saturate(1.1)',
      suggestedProductId: 'meal',
      suggestionReason:
        'Plan balanced meals, weekly grocery lists, and everyday fuel without rigid guesswork.',
      story:
        'Energy starts long before the first meeting or workout. Simple, repeatable meals keep mornings effortless and support steady focus throughout the day.',
    },
    secondary: {
      src: '/assets/editorial/editorial-momentum.webp',
      alt: 'Motion-blurred runner moving with steady forward stride',
      objectPosition: 'center 38%',
      imageFilter: 'brightness(1.1) contrast(1.03) saturate(1.06)',
      suggestedProductId: 'body',
      suggestionReason:
        'Track how consistent habits and fueling translate into long-term body progress.',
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
      imageFilter: 'brightness(1.16) contrast(1.02) saturate(1.1)',
      suggestedProductId: 'workout',
      suggestionReason:
        'Log sets, weights, volume charts, and progressive overload across every training block.',
      story:
        'Strength grows through patient repetition. Track every session cleanly so you can walk into the gym knowing exactly what comes next.',
    },
    secondary: {
      src: '/assets/editorial/editorial-recovery.webp',
      alt: 'Overhead view of a swimmer cutting cleanly through a turquoise lap pool',
      objectPosition: 'center 42%',
      imageFilter: 'brightness(1.08) saturate(1.1)',
      suggestedProductId: 'body',
      suggestionReason:
        'Log measurements, check-in photos, and recovery trends across months of steady work.',
      story:
        'Real conditioning balances effort with recovery. Step back, track how your body adapts over time, and appreciate the distance you have already covered.',
    },
  },
];

function columnClipInset(idx: number): string {
  const left = idx * 25;
  const right = (3 - idx) * 25;
  return `inset(0% ${right}% 0% ${left}%)`;
}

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
  const cursorTargetRef = useRef({ x: 0, y: 0 });
  const cursorCurrentRef = useRef({ x: 0, y: 0 });
  const cursorRafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const expandRafRef = useRef<number | null>(null);

  const [inView, setInView] = useState(prefersReducedMotion);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  // Active index drives the sliding title & detail panel; expandingLayer drives the clip-path morph
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [expandingIndex, setExpandingIndex] = useState<number | null>(null);
  const [isFullyExpanded, setIsFullyExpanded] = useState(false);
  const [showSecondary, setShowSecondary] = useState(false);
  const [swapTick, setSwapTick] = useState(0);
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

  // Trigger choreographed entrance once when scrolled into view
  useEffect(() => {
    if (prefersReducedMotion) {
      setInView(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (expandRafRef.current) window.cancelAnimationFrame(expandRafRef.current);
      if (cursorRafRef.current) window.cancelAnimationFrame(cursorRafRef.current);
    };
  }, []);

  // Velvety inertia loop for the desktop asterisk cursor
  const runCursorLoop = useCallback(() => {
    const el = cursorRef.current;
    if (!el) {
      cursorRafRef.current = null;
      return;
    }
    const target = cursorTargetRef.current;
    const current = cursorCurrentRef.current;
    const dx = target.x - current.x;
    const dy = target.y - current.y;
    current.x += dx * 0.18;
    current.y += dy * 0.18;
    el.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;

    if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
      cursorRafRef.current = window.requestAnimationFrame(runCursorLoop);
    } else {
      cursorRafRef.current = null;
    }
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      cursorTargetRef.current.x = e.clientX - rect.left;
      cursorTargetRef.current.y = e.clientY - rect.top;
      if (!cursorRafRef.current) {
        cursorRafRef.current = window.requestAnimationFrame(runCursorLoop);
      }
    },
    [prefersReducedMotion, runCursorLoop]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (rect) {
        cursorCurrentRef.current.x = e.clientX - rect.left;
        cursorCurrentRef.current.y = e.clientY - rect.top;
        cursorTargetRef.current.x = cursorCurrentRef.current.x;
        cursorTargetRef.current.y = cursorCurrentRef.current.y;
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${cursorCurrentRef.current.x}px, ${cursorCurrentRef.current.y}px, 0) translate(-50%, -50%)`;
        }
      }
      setCursorVisible(true);
    },
    [prefersReducedMotion]
  );

  const collapsePanel = useCallback(() => {
    if (expandRafRef.current) window.cancelAnimationFrame(expandRafRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);

    setActiveIndex(null);
    setIsFullyExpanded(false);

    if (prefersReducedMotion) {
      setExpandingIndex(null);
      setShowSecondary(false);
      setSwapTick(0);
      return;
    }

    // Wait for clip-path contraction back into the column before unmounting & resetting swap state
    closeTimerRef.current = window.setTimeout(() => {
      setExpandingIndex(null);
      setShowSecondary(false);
      setSwapTick(0);
    }, 760);
  }, [prefersReducedMotion]);

  const handleSelectColumn = useCallback(
    (idx: number) => {
      if (activeIndex === idx) {
        collapsePanel();
        return;
      }

      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (expandRafRef.current) window.cancelAnimationFrame(expandRafRef.current);

      setShowSecondary(false);
      setSwapTick(0);
      setHoveredIndex(idx);
      setActiveIndex(idx);

      if (prefersReducedMotion) {
        setExpandingIndex(idx);
        setIsFullyExpanded(true);
        return;
      }

      // Mount layer clipped strictly to the clicked column strip, then expand smoothly next frame
      setExpandingIndex(idx);
      setIsFullyExpanded(false);
      expandRafRef.current = window.requestAnimationFrame(() => {
        expandRafRef.current = window.requestAnimationFrame(() => {
          setIsFullyExpanded(true);
        });
      });
    },
    [activeIndex, collapsePanel, prefersReducedMotion]
  );

  const handleTogglePhoto = useCallback(() => {
    setShowSecondary((prev) => !prev);
    setSwapTick((prev) => prev + 1);
  }, []);

  // Close expanded view on Escape for keyboard accessibility.
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        collapsePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, collapsePanel]);

  const activePillar = activeIndex !== null ? EDITORIAL_PILLARS[activeIndex] : null;
  const expandingPillar = expandingIndex !== null ? EDITORIAL_PILLARS[expandingIndex] : null;

  const activePhoto = activePillar
    ? showSecondary
      ? activePillar.secondary
      : activePillar.primary
    : null;
  const expandingPhoto = expandingPillar
    ? showSecondary
      ? expandingPillar.secondary
      : expandingPillar.primary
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

  const secondaryPreloadedRef = useRef(false);
  const preloadSecondaryImages = useCallback(() => {
    if (secondaryPreloadedRef.current) return;
    secondaryPreloadedRef.current = true;
    const urls = new Set<string>();
    for (const pillar of EDITORIAL_PILLARS) {
      urls.add(pillar.secondary.src);
    }
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="Maloxie lifestyle pillars and app recommendations"
      onPointerMove={handlePointerMove}
      onPointerEnter={(e) => {
        preloadSecondaryImages();
        handlePointerEnter(e);
      }}
      onPointerLeave={() => {
        setHoveredIndex(null);
        setCursorVisible(false);
      }}
      className="relative scroll-mt-[72px] w-full overflow-hidden bg-[#f5f5f2] text-[#111315]"
    >
      {/* Velvety inertia asterisk cursor inside desktop panel view (matches reference video) */}
      {!prefersReducedMotion && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 z-50 hidden select-none text-[40px] font-light leading-none text-white mix-blend-difference transition-opacity duration-200 lg:block ${
            cursorVisible ? 'opacity-95' : 'opacity-0'
          }`}
        >
          *
        </div>
      )}

      {/* ───────────────────────────── DESKTOP / LANDSCAPE TABLET (lg+) ───────────────────────────── */}
      <div className="hidden lg:flex lg:flex-col">
        {/* Crisp alabaster editorial header band so headline is always unobstructed and bright */}
        <div className="relative z-20 grid grid-cols-4 border-b border-black/[0.09] bg-[#f5f5f2]">
          <div className="flex flex-col justify-between border-r border-black/[0.09] px-6 py-7 xl:px-10 xl:py-8">
            <div
              className={`inline-flex items-center gap-2 text-[#111315] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#111315]/70" aria-hidden="true" />
              <span className="font-sans text-[13px] font-medium tracking-[0.04em]">
                Maloxie
              </span>
            </div>
            <p
              className={`mt-4 text-[11px] font-medium text-[#111315]/50 transition-all duration-700 delay-75 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
              }`}
            >
              Select any column to expand
            </p>
          </div>

          <div className="flex flex-col justify-between border-r border-black/[0.09] px-6 py-7 xl:px-10 xl:py-8">
            <p
              className={`max-w-[18ch] font-sans text-[13px] leading-[1.45] text-[#111315]/72 transition-all duration-700 delay-100 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              Where calm meets daily discipline
            </p>
            <p
              className={`mt-4 text-[11px] font-medium text-[#111315]/50 transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
              }`}
            >
              Four pillars · Six apps
            </p>
          </div>

          <div className="col-span-2 flex flex-col items-start justify-center gap-4 px-6 py-7 xl:px-10 xl:py-8">
            <h2
              className={`max-w-[18ch] font-display text-[clamp(1.55rem,2.55vw,2.45rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#111315] text-balance transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              Building calm momentum, daily
            </h2>

            <div
              className={`flex flex-wrap items-center gap-4 transition-all duration-700 delay-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
              }`}
            >
              <button
                type="button"
                onClick={onScrollToForge}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#111315]/30 bg-white px-5 py-2 text-[11px] font-medium tracking-[0.09em] uppercase text-[#111315] transition-[background-color,border-color,color] duration-200 hover:border-[#111315] hover:bg-[#111315] hover:text-white focus-visible:outline-[#111315]"
              >
                <span>Explore Forge</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {activePillar && (
                <button
                  type="button"
                  onClick={collapsePanel}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#111315]/75 underline underline-offset-4 decoration-[#111315]/35 transition-colors hover:text-[#111315] hover:decoration-[#111315]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>All pillars</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Full-bleed bright 4-column photography stage with physical clip-path expansion */}
        <div className="relative h-[540px] w-full overflow-hidden bg-[#eaeae6] xl:h-[610px]">
          {/* Base layer: All 4 bright photos shown simultaneously inside their columns */}
          <div className="absolute inset-0 z-0 grid grid-cols-4">
            {EDITORIAL_PILLARS.map((pillar, idx) => {
              const isHovered = activeIndex === null && hoveredIndex === idx;
              const isOtherHovered = activeIndex === null && hoveredIndex !== null && hoveredIndex !== idx;

              return (
                <div
                  key={pillar.id}
                  className={`relative h-full w-full overflow-hidden transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  }`}
                  style={{ transitionDelay: inView ? `${idx * 65}ms` : '0ms' }}
                >
                  <img
                    src={pillar.primary.src}
                    alt={pillar.primary.alt}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHovered
                        ? 'scale-[1.055] opacity-100'
                        : isOtherHovered
                          ? 'scale-[0.99] opacity-88'
                          : 'scale-100 opacity-100'
                    }`}
                    style={{
                      objectPosition: pillar.primary.objectPosition,
                      filter: pillar.primary.imageFilter,
                    }}
                  />
                  {/* Minimal bottom edge scrim ONLY behind caption text so top & middle stay bright */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-black/72 via-black/26 to-transparent"
                  />
                </div>
              );
            })}
          </div>

          {/* EXACT Visionary morph layer: expands physically via clip-path out from the clicked column strip */}
          {expandingPillar && expandingPhoto && expandingIndex !== null && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden will-change-[clip-path,transform]"
              style={{
                clipPath: isFullyExpanded ? 'inset(0% 0% 0% 0%)' : columnClipInset(expandingIndex),
                transition: prefersReducedMotion
                  ? 'none'
                  : 'clip-path 780ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Primary photo inside the morphing clip frame (gentle lens settle scale 1.07 -> 1) */}
              <img
                src={expandingPillar.primary.src}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover will-change-transform"
                style={{
                  objectPosition: expandingPillar.primary.objectPosition,
                  filter: expandingPillar.primary.imageFilter,
                  transform: isFullyExpanded ? 'scale(1)' : 'scale(1.075)',
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />

              {/* Circular-bloom swap layer when user clicks the bottom-right circular preview inset */}
              {swapTick > 0 && (
                <img
                  key={`${expandingPillar.id}-swap-${showSecondary ? 'secondary' : 'primary'}-${swapTick}`}
                  src={expandingPhoto.src}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="maloxie-editorial-circle-bloom absolute inset-0 h-full w-full object-cover will-change-[clip-path,transform]"
                  style={{
                    objectPosition: expandingPhoto.objectPosition,
                    filter: expandingPhoto.imageFilter,
                  }}
                />
              )}

              {/* Light-touch bottom & right scrims ONLY so expanded photo stays bright and vivid */}
              <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/78 via-black/38 to-transparent" />
              <div className="absolute inset-0 bg-[linear-gradient(to_left,rgba(0,0,0,0.42)_0%,transparent_58%)]" />
            </div>
          )}

          {/* Continuous 4-column hairline dividers sweeping down on entrance */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 grid grid-cols-4"
          >
            <div
              className={`border-r border-white/30 ${
                inView ? 'maloxie-editorial-hairline' : 'opacity-0'
              }`}
              style={{ animationDelay: '100ms' }}
            />
            <div
              className={`border-r border-white/30 ${
                inView ? 'maloxie-editorial-hairline' : 'opacity-0'
              }`}
              style={{ animationDelay: '180ms' }}
            />
            <div
              className={`border-r border-white/30 ${
                inView ? 'maloxie-editorial-hairline' : 'opacity-0'
              }`}
              style={{ animationDelay: '260ms' }}
            />
            <div />
          </div>

          {/* Clickable 4-column overlay controls — active column title glides horizontally to col 1 */}
          <div className="relative z-30 grid h-full grid-cols-4">
            {EDITORIAL_PILLARS.map((pillar, idx) => {
              const isActive = activeIndex === idx;
              const isOtherActive = activeIndex !== null && !isActive;
              const displayProduct = productById.get(pillar.primary.suggestedProductId);

              // Exact column-1 horizontal slide matching frames 00:10–00:11 and 00:14–00:15
              const titleSlideX = isActive ? -idx * 100 : 0;

              return (
                <button
                  key={pillar.id}
                  type="button"
                  onMouseEnter={() => {
                    if (activeIndex === null) setHoveredIndex(idx);
                  }}
                  onClick={() => handleSelectColumn(idx)}
                  aria-expanded={isActive}
                  className={`group flex h-full w-full cursor-pointer flex-col justify-end px-6 pb-8 text-left focus-visible:outline-white xl:px-8 xl:pb-10 ${
                    isOtherActive ? 'pointer-events-none' : ''
                  }`}
                >
                  <div
                    className={`will-change-[transform,opacity] transition-[transform,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      inView ? '' : 'opacity-0 translate-y-6'
                    }`}
                    style={{
                      transform: isOtherActive
                        ? 'translate3d(0, 18px, 0)'
                        : `translate3d(${titleSlideX}%, 0, 0)`,
                      opacity: isOtherActive ? 0 : 1,
                      transitionDuration: isActive
                        ? '760ms'
                        : isOtherActive
                          ? '360ms'
                          : '620ms',
                    }}
                  >
                    <span className="block font-mono text-[11px] tabular-nums text-white/88 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
                      {pillar.index}
                    </span>

                    <span
                      className={`mt-1.5 block font-display font-medium leading-[1.12] tracking-[-0.02em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.48)] transition-[transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? 'text-[clamp(1.25rem,1.9vw,1.9rem)]'
                          : 'text-[clamp(1.05rem,1.45vw,1.5rem)]'
                      }`}
                    >
                      {pillar.label}
                    </span>

                    {displayProduct && (
                      <span className="mt-2.5 inline-flex items-center gap-2 text-[12px] leading-snug text-white/94 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
                        <img
                          src={displayProduct.icon}
                          alt=""
                          width={18}
                          height={18}
                          className="h-[18px] w-[18px] shrink-0 rounded-[4px] object-contain"
                        />
                        <span className="truncate">
                          <span className="text-white/75">Best fit</span>
                          <span className="mx-1.5 text-white/55" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-white">
                            {displayProduct.shortName}
                          </span>
                        </span>
                      </span>
                    )}

                    {activeIndex === null ? (
                      <span className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-white/82 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] transition-colors duration-200 group-hover:text-white">
                        <span>Open story</span>
                        <ArrowRight
                          className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    ) : (
                      isActive && (
                        <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-white/82 underline underline-offset-4 decoration-white/40 transition-colors hover:text-white hover:decoration-white">
                          <span>Back to 4 columns</span>
                        </span>
                      )
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Expanded detail panel anchored cleanly across cols 3–4 bottom-right (matches video) */}
          {activePillar && activePhoto && insetPhoto && (
            <div
              key={`${activePillar.id}-panel`}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-40 grid grid-cols-4 items-end"
            >
              <div className="col-span-2" />
              <div className="pointer-events-auto col-span-2 flex flex-col items-start gap-5 px-7 pb-8 xl:px-10 xl:pb-10">
                {/* Circular inset preview thumbnail — blooms into full-bleed swap on click */}
                <button
                  type="button"
                  onClick={handleTogglePhoto}
                  title={
                    insetSuggestedProduct
                      ? `Preview ${insetSuggestedProduct.name}`
                      : 'Switch photo'
                  }
                  className="maloxie-editorial-inset-pop group relative flex cursor-pointer items-center gap-4 text-left focus-visible:outline-white"
                >
                  <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-white/88 bg-[#e6e6e2] shadow-[0_16px_42px_rgba(0,0,0,0.38)] xl:h-28 xl:w-28">
                    <img
                      src={insetPhoto.src}
                      alt={insetPhoto.alt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                      style={{
                        objectPosition: insetPhoto.objectPosition,
                        filter: insetPhoto.imageFilter,
                      }}
                    />
                    <span className="absolute bottom-1 right-1 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/75 bg-white text-[#111315] shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45">
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="space-y-0.5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                    <span className="block text-[11px] font-medium text-white/80">
                      {showSecondary ? 'Back to main photo' : 'Next photo'}
                    </span>
                    {insetSuggestedProduct && (
                      <span className="block text-[13px] font-semibold text-white">
                        {insetSuggestedProduct.name}
                      </span>
                    )}
                  </span>
                </button>

                {/* Editorial story + clean unboxed app suggestion */}
                <div
                  key={`${activePillar.id}-${showSecondary ? 'secondary' : 'primary'}-copy`}
                  className="maloxie-editorial-copy-in max-w-lg space-y-3.5"
                >
                  <p className="text-[14px] leading-relaxed text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)] xl:text-[15px]">
                    {activePhoto.story}
                  </p>

                  {activeSuggestedProduct && (
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/30 pt-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={activeSuggestedProduct.icon}
                          alt=""
                          width={34}
                          height={34}
                          className="h-[34px] w-[34px] shrink-0 rounded-lg object-contain shadow-sm"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] text-white/80">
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
                        className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-white underline underline-offset-4 decoration-white/60 transition-colors hover:decoration-white"
                      >
                        <span>Open {activeSuggestedProduct.shortName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {activeSuggestedProduct && (
                    <p className="text-[12px] leading-relaxed text-white/82">
                      {activePhoto.suggestionReason}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={onScrollToForge}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 pt-0.5 text-[12px] font-medium text-white/90 transition-colors hover:text-white"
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
      <div className="bg-[#f5f5f2] text-[#111315] lg:hidden">
        <div className="space-y-4 px-5 pb-7 pt-10 sm:px-8">
          <div className="inline-flex items-center gap-2 text-[#111315]/75">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-xs font-medium">Maloxie · Where calm meets discipline</span>
          </div>

          <h2 className="font-display text-[clamp(1.6rem,6.5vw,2.35rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#111315] text-balance">
            Building calm momentum, daily
          </h2>

          <button
            type="button"
            onClick={onScrollToForge}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#111315]/30 bg-white px-5 py-2 text-xs font-medium tracking-[0.06em] uppercase text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
          >
            <span>Explore Forge</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-black/[0.08] border-t border-black/[0.08]">
          {EDITORIAL_PILLARS.map((pillar) => {
            const isOpen = mobileOpenId === pillar.id;
            const isSwapped = Boolean(mobileSwappedIds[pillar.id]);
            const currentPhoto = isSwapped ? pillar.secondary : pillar.primary;
            const altPhoto = isSwapped ? pillar.primary : pillar.secondary;
            const suggestedProduct = productById.get(currentPhoto.suggestedProductId);
            const altSuggestedProduct = productById.get(altPhoto.suggestedProductId);

            return (
              <div key={pillar.id} className="relative bg-[#f5f5f2]">
                <button
                  type="button"
                  onClick={() => setMobileOpenId(isOpen ? '' : pillar.id)}
                  aria-expanded={isOpen}
                  className="relative flex w-full cursor-pointer items-end justify-between gap-4 overflow-hidden px-5 py-6 text-left transition-[min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8"
                  style={{ minHeight: isOpen ? 280 : 180 }}
                >
                  <img
                    key={`${pillar.id}-${isSwapped ? 'secondary' : 'primary'}`}
                    src={currentPhoto.src}
                    alt={currentPhoto.alt}
                    referrerPolicy="no-referrer"
                    className={`maloxie-editorial-circle-bloom absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'scale-100' : 'scale-[1.03]'
                    }`}
                    style={{
                      objectPosition: currentPhoto.objectPosition,
                      filter: currentPhoto.imageFilter,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-black/72 via-black/28 to-transparent"
                  />

                  <div className="relative z-10 min-w-0">
                    <span className="font-mono text-[11px] tabular-nums text-white/85">
                      {pillar.index}
                    </span>
                    <h3 className="mt-0.5 font-display text-lg font-medium tracking-[-0.015em] text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
                      {pillar.label}
                    </h3>
                    {suggestedProduct && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-white/92">
                        <img
                          src={suggestedProduct.icon}
                          alt=""
                          width={16}
                          height={16}
                          className="h-4 w-4 shrink-0 rounded-[4px] object-contain"
                        />
                        <span>
                          Best fit ·{' '}
                          <span className="font-semibold text-white">
                            {suggestedProduct.shortName}
                          </span>
                        </span>
                      </p>
                    )}
                  </div>

                  <span className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#111315]">
                    <ArrowRight
                      className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {/* Smooth CSS grid-row accordion expansion on mobile */}
                <div
                  className="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-4 bg-[#f5f5f2] px-5 py-6 text-[#111315] sm:px-8">
                      <p className="text-[14px] leading-relaxed text-[#111315]/80">
                        {currentPhoto.story}
                      </p>

                      {suggestedProduct && (
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.09] pt-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={suggestedProduct.icon}
                              alt=""
                              width={32}
                              height={32}
                              className="h-8 w-8 shrink-0 rounded-lg object-contain"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] text-[#111315]/58">Suggested app</p>
                              <p className="truncate text-sm font-semibold text-[#111315]">
                                {suggestedProduct.name}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectProduct(suggestedProduct)}
                            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#111315] underline underline-offset-4 decoration-[#111315]/35"
                          >
                            <span>Open {suggestedProduct.shortName}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      <p className="text-xs leading-relaxed text-[#111315]/62">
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
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-black/15">
                          <img
                            src={altPhoto.src}
                            alt={altPhoto.alt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                            style={{
                              objectPosition: altPhoto.objectPosition,
                              filter: altPhoto.imageFilter,
                            }}
                          />
                        </span>
                        <span className="text-xs text-[#111315]/68">
                          {isSwapped ? 'Back to main photo' : 'Swap photo'}
                          {altSuggestedProduct && (
                            <span className="block font-semibold text-[#111315]">
                              See {altSuggestedProduct.name}
                            </span>
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
