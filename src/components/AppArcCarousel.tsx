import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShoppingBag,
} from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_DARK_BUBBLE } from './soap-bubble/subtle-preset';
import { EnamelBadge, useEnamelBadgeCache, type BadgeFinish } from './enamel-badge';
import { StarBorder } from './StarBorder';
import { formatPrice, getDiscountPercent, type MaloxieProduct } from '../data/content';

interface AppArcCarouselProps {
  products: MaloxieProduct[];
  ownedIds?: Set<string>;
  bagIds?: string[];
  onSelectProduct: (product: MaloxieProduct) => void;
  onAddToBag?: (productId: string) => void;
  onOpenBag?: () => void;
  onOpenLibrary?: () => void;
}

const TWO_PI = Math.PI * 2;

const GLOW_MAP: Record<string, { rgb: string; secondaryRgb: string }> = {
  forge: { rgb: '230, 235, 242', secondaryRgb: '148, 163, 184' },
  habit: { rgb: '139, 92, 246', secondaryRgb: '99, 102, 241' },
  meal: { rgb: '217, 138, 74', secondaryRgb: '154, 91, 44' },
  workout: { rgb: '249, 115, 22', secondaryRgb: '234, 88, 12' },
  body: { rgb: '59, 130, 246', secondaryRgb: '29, 78, 216' },
  study: { rgb: '244, 63, 94', secondaryRgb: '190, 18, 60' },
};

const ENAMEL_FINISH_MAP: Record<string, { finish: BadgeFinish; backing: string }> = {
  forge: { finish: 'silver', backing: '#0f1210' },
  habit: { finish: 'silver', backing: '#11101d' },
  meal: { finish: 'gold', backing: '#1a1410' },
  workout: { finish: 'copper', backing: '#1a110c' },
  body: { finish: 'silver', backing: '#0d1522' },
  study: { finish: 'gold', backing: '#1b1014' },
};

function getGlow(product: MaloxieProduct): { rgb: string; secondaryRgb: string } {
  return GLOW_MAP[product.id] ?? { rgb: '220, 225, 235', secondaryRgb: '140, 150, 165' };
}

function getEnamelStyle(product: MaloxieProduct): { finish: BadgeFinish; backing: string } {
  return ENAMEL_FINISH_MAP[product.id] ?? { finish: 'silver', backing: '#101012' };
}

function normalizeAngle(rad: number): number {
  let a = rad % TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  if (a < -Math.PI) a += TWO_PI;
  return a;
}

/**
 * Silky 60/120fps Maloxie 3D Orbital App Carousel.
 * Built strictly with GPU compositor properties (translate3d, scale, opacity)
 * and zero-cost pure radial-gradient glows (no animated CSS blur/drop-shadow
 * filters) so swirls glide effortlessly on both desktop and iPad Safari.
 */
export const AppArcCarousel = memo(function AppArcCarousel({
  products,
  ownedIds,
  bagIds = [],
  onSelectProduct,
  onAddToBag,
  onOpenBag,
  onOpenLibrary,
}: AppArcCarouselProps) {
  const orderedProducts = useMemo(() => {
    const order = ['forge', 'habit', 'meal', 'workout', 'body', 'study'];
    const mapped = order
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is MaloxieProduct => Boolean(p));
    return mapped.length === products.length ? mapped : products;
  }, [products]);

  const count = orderedProducts.length;
  const stepRad = TWO_PI / Math.max(1, count);

  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isAutoOrbit, setIsAutoOrbit] = useState(!prefersReducedMotion);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const glowRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const yawSettersRef = useRef<(((degrees: number) => void) | null)[]>([]);
  const lastYawRef = useRef<number[]>(Array(6).fill(0));
  const stageWidthRef = useRef(960);
  const badgeCache = useEnamelBadgeCache();

  // Physics refs (updated at display refresh rate with zero React re-renders)
  const angleRef = useRef(0);
  const velocityRef = useRef(0);
  const targetAngleRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragLastTimeRef = useRef(0);
  const suppressClickRef = useRef(false);
  const hoveredIdxRef = useRef<number | null>(null);
  const activeIdxRef = useRef(0);
  const autoOrbitRef = useRef(!prefersReducedMotion);
  const introProgressRef = useRef(prefersReducedMotion ? 1 : 0);
  // Smoothed per-icon hover lift (eliminates snapping when entering/leaving)
  const hoverLiftRef = useRef<number[]>(Array(6).fill(0));
  const wakeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    hoveredIdxRef.current = hoveredIndex;
    wakeLoopRef.current?.();
  }, [hoveredIndex]);

  useEffect(() => {
    autoOrbitRef.current = isAutoOrbit;
    if (isAutoOrbit) wakeLoopRef.current?.();
  }, [isAutoOrbit]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      stageWidthRef.current = el.clientWidth || 960;
      wakeLoopRef.current?.();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const rotateToIndex = useCallback(
    (index: number) => {
      const desired = -index * stepRad;
      const diff = normalizeAngle(desired - angleRef.current);
      targetAngleRef.current = angleRef.current + diff;
      velocityRef.current = 0;
      wakeLoopRef.current?.();
    },
    [stepRad]
  );

  const handleStep = useCallback(
    (delta: number) => {
      const next = (activeIdxRef.current + delta + count) % count;
      rotateToIndex(next);
    },
    [count, rotateToIndex]
  );

  // Pure compositor-only animation loop (pauses cleanly when off-screen or tab is hidden!)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isDisposed = false;

    const startLoop = () => {
      if (isDisposed || rafId || !isVisible || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };
    wakeLoopRef.current = startLoop;

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (isDisposed || !isVisible || document.hidden) return;

      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      if (introProgressRef.current < 1) {
        introProgressRef.current = Math.min(1, introProgressRef.current + dt * 1.1);
      }
      const introEase = 1 - Math.pow(1 - introProgressRef.current, 4);

      if (!draggingRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          // Smooth critically-damped easing to target
          angleRef.current += diff * (1 - Math.exp(-dt * 9.5));
          if (Math.abs(diff) < 0.0015) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          }
        } else if (Math.abs(velocityRef.current) > 0.008) {
          angleRef.current += velocityRef.current * dt;
          // Silky exponential drag damping
          velocityRef.current *= Math.exp(-dt * 3.8);
          if (Math.abs(velocityRef.current) < 0.08) {
            const nearest = Math.round(-angleRef.current / stepRad);
            targetAngleRef.current = -nearest * stepRad;
            velocityRef.current = 0;
          }
        } else if (autoOrbitRef.current && hoveredIdxRef.current === null) {
          angleRef.current -= dt * 0.24;
        }
      }

      const w = stageWidthRef.current;
      const isNarrow = w < 640;
      // Keep side orbiting icons fully within narrow phone viewports
      const maxNarrowRx = Math.max(76, w * 0.5 - 52);
      const rx = (isNarrow ? Math.min(118, Math.max(76, Math.min(maxNarrowRx, w * 0.34))) : Math.min(390, w * 0.37)) * introEase;
      const ry = (isNarrow ? 30 : 50) * introEase;

      let bestIdx = 0;
      let bestCos = -2;

      for (let i = 0; i < count; i++) {
        const theta = angleRef.current + i * stepRad;
        const c = Math.cos(theta);
        const s = Math.sin(theta);

        if (c > bestCos) {
          bestCos = c;
          bestIdx = i;
        }

        // Smooth hover lift interpolation
        const targetLift = hoveredIdxRef.current === i && !draggingRef.current ? 1 : 0;
        const prevLift = hoverLiftRef.current[i] ?? 0;
        const lift = prevLift + (targetLift - prevLift) * (1 - Math.exp(-dt * 12));
        hoverLiftRef.current[i] = lift;

        const el = itemRefs.current[i];
        if (!el) continue;

        const depth = (c + 1) * 0.5; // 0 (back) .. 1 (front)
        const floatY = prefersReducedMotion
          ? 0
          : Math.sin(t * 1.5 + i * 1.047) * (isNarrow ? 2.5 : 4.5);

        const tx = s * rx;
        const ty = -(1 - c) * ry + floatY - lift * 12 + (1 - introEase) * 20;
        const baseScale = isNarrow ? 0.6 + 0.42 * depth : 0.64 + 0.44 * depth;
        const scale = baseScale * (1 + lift * 0.1) * (0.76 + 0.24 * introEase);
        const opacity = (0.38 + 0.62 * depth * depth * 0.65 + 0.35 * depth * 0.62) * introEase;
        const clampedOpacity = Math.min(1, opacity + lift * 0.25);

        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = clampedOpacity.toFixed(3);
        el.style.zIndex = String(Math.round(depth * 1000 + lift * 400));

        // Drive pure radial-gradient glow opacity directly in rAF (zero blur cost!)
        const glowEl = glowRefs.current[i];
        if (glowEl) {
          const glowOpacity = Math.min(1, 0.22 + depth * 0.52 + lift * 0.32) * introEase;
          glowEl.style.opacity = glowOpacity.toFixed(3);
        }

        // Gently turn visible 3D enamel badges along the orbit arc (throttled for zero stutter)
        if (!prefersReducedMotion && depth >= 0.2) {
          const setYaw = yawSettersRef.current[i];
          if (setYaw) {
            const targetYaw = hoveredIdxRef.current === i ? 0 : s * 24;
            const prevYaw = lastYawRef.current[i] ?? 0;
            if (Math.abs(targetYaw - prevYaw) >= 2.2) {
              lastYawRef.current[i] = targetYaw;
              setYaw(targetYaw);
            }
          }
        }
      }

      // Only update React state when frontmost app genuinely crosses with small hysteresis
      if (bestIdx !== activeIdxRef.current) {
        const currentCos = Math.cos(angleRef.current + activeIdxRef.current * stepRad);
        if (bestCos - currentCos > 0.04) {
          activeIdxRef.current = bestIdx;
          setActiveIndex(bestIdx);
        }
      }

      // Under reduced motion, stop spinning the loop once settled until user interacts again
      const isSettled =
        introProgressRef.current >= 1 &&
        !draggingRef.current &&
        targetAngleRef.current === null &&
        Math.abs(velocityRef.current) <= 0.008 &&
        hoverLiftRef.current.every((v) => Math.abs(v) < 0.002);
      if (prefersReducedMotion && isSettled) {
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const stageEl = stageRef.current;
    const observer =
      stageEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) startLoop();
              else stopLoop();
            },
            { rootMargin: '120px 0px' }
          )
        : null;
    if (observer && stageEl) observer.observe(stageEl);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();
    return () => {
      isDisposed = true;
      wakeLoopRef.current = null;
      stopLoop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [count, stepRad, prefersReducedMotion]);

  // Smooth pointer drag with velocity tracking
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    targetAngleRef.current = null;
    velocityRef.current = 0;
    dragStartXRef.current = event.clientX;
    dragLastXRef.current = event.clientX;
    dragLastTimeRef.current = performance.now();
    suppressClickRef.current = false;
    wakeLoopRef.current?.();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const dx = event.clientX - dragLastXRef.current;
    const dt = Math.max(0.008, (now - dragLastTimeRef.current) / 1000);
    if (Math.abs(event.clientX - dragStartXRef.current) > 6) {
      suppressClickRef.current = true;
    }

    const sensitivity = stageWidthRef.current < 640 ? 0.0072 : 0.0044;
    const dAngle = dx * sensitivity;
    angleRef.current += dAngle;
    // Blend velocity for silky release feel (avoids erratic frame spikes)
    const instantVel = dAngle / dt;
    velocityRef.current = velocityRef.current * 0.55 + instantVel * 0.45;

    dragLastXRef.current = event.clientX;
    dragLastTimeRef.current = now;
  };

  const endDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    velocityRef.current = Math.max(-5.2, Math.min(5.2, velocityRef.current));
    if (Math.abs(velocityRef.current) < 0.14) {
      const nearest = Math.round(-angleRef.current / stepRad);
      targetAngleRef.current = -nearest * stepRad;
      velocityRef.current = 0;
    }
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 3) {
      return;
    }
    targetAngleRef.current = null;
    angleRef.current -= event.deltaX * 0.0026;
    velocityRef.current = Math.max(-4.5, Math.min(4.5, -event.deltaX * 0.014));
  };

  const focusedProduct = orderedProducts[activeIndex] ?? orderedProducts[0];
  const focusedGlow = focusedProduct ? getGlow(focusedProduct) : { rgb: '220, 225, 235', secondaryRgb: '140, 150, 165' };
  const focusedOwned = focusedProduct
    ? Boolean(
        ownedIds?.has(focusedProduct.id) ||
          ownedIds?.has('sub-all') ||
          (!focusedProduct.isFlagship &&
            (ownedIds?.has('forge') || ownedIds?.has('sub-apps')))
      )
    : false;
  const focusedInBag = focusedProduct ? bagIds.includes(focusedProduct.id) : false;

  return (
    <div className="w-full space-y-6">
      {/* Silky GPU-composited 3D Orbital Icon Stage */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Maloxie apps orbital showcase"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          endDrag();
          setHoveredIndex(null);
        }}
        onWheel={handleWheel}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            handleStep(1);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            handleStep(-1);
          } else if (event.key === 'Enter' || event.key === ' ') {
            if (focusedProduct && document.activeElement === stageRef.current) {
              event.preventDefault();
              onSelectProduct(focusedProduct);
            }
          }
        }}
        className={`relative mx-auto flex h-[286px] w-full max-w-5xl items-end justify-center overflow-x-clip pb-12 outline-none select-none touch-pan-y sm:h-[360px] sm:pb-14 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Crisp orbital horizon ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-10 h-20 rounded-[100%] border border-white/[0.11] sm:inset-x-20 sm:h-28"
        />

        {/* Pure radial-gradient stage floor glow (zero GPU blur cost!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-60 transition-[background] duration-700 ease-out"
          style={{
            background: `radial-gradient(ellipse 46% 42% at 50% 80%, rgba(${focusedGlow.rgb}, 0.28) 0%, rgba(${focusedGlow.secondaryRgb}, 0.12) 38%, transparent 72%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-56 w-[440px] max-w-full -translate-x-1/2 transition-[background] duration-700 ease-out"
          style={{
            background: `radial-gradient(ellipse 60% 55% at 50% 30%, rgba(${focusedGlow.rgb}, 0.12) 0%, transparent 74%)`,
          }}
        />

        {/* Floating Squircle App Icons — zero animated blur, pure translate3d + scale */}
        {orderedProducts.map((product, index) => {
          const glow = getGlow(product);
          const isActive = index === activeIndex;
          const isHovered = index === hoveredIndex;
          const isOwned = Boolean(
            ownedIds?.has(product.id) ||
              ownedIds?.has('sub-all') ||
              (!product.isFlagship &&
                (ownedIds?.has('forge') || ownedIds?.has('sub-apps')))
          );
          const inBag = bagIds.includes(product.id);
          const hasWalkthrough = Boolean(product.media && product.media.length > 0);

          return (
            <button
              key={product.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              onPointerEnter={() => setHoveredIndex(index)}
              onPointerLeave={() => {
                setHoveredIndex((prev) => (prev === index ? null : prev));
              }}
              onFocus={() => {
                setHoveredIndex(index);
                rotateToIndex(index);
              }}
              onBlur={() => setHoveredIndex(null)}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                onSelectProduct(product);
              }}
              aria-label={`Open ${product.name}${hasWalkthrough ? ' walkthrough' : ''}`}
              className="absolute bottom-10 left-1/2 -ml-[58px] flex w-[116px] flex-col items-center gap-2.5 bg-transparent outline-none will-change-[transform,opacity] cursor-pointer focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:rounded-3xl sm:bottom-12 sm:-ml-[74px] sm:w-[148px]"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              {/* Pure CSS radial-gradient premium jewel glow (100% GPU compositor smooth) */}
              <span
                ref={(el) => {
                  glowRefs.current[index] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-full will-change-[opacity] sm:-inset-12"
                style={{
                  background: `radial-gradient(circle at 50% 44%, rgba(${glow.rgb}, 0.56) 0%, rgba(${glow.rgb}, 0.24) 30%, rgba(${glow.secondaryRgb}, 0.10) 52%, transparent 72%)`,
                }}
              />

              <div className="relative h-[126px] w-[112px] sm:h-[164px] sm:w-[144px]">
                {/* Crisp under-icon radial light bounce */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 inset-x-0 h-8 rounded-full"
                  style={{
                    background: `radial-gradient(ellipse at center, rgba(${glow.rgb}, ${
                      isHovered ? 0.65 : isActive ? 0.45 : 0.16
                    }) 0%, transparent 72%)`,
                  }}
                />

                <div className="pointer-events-none relative h-full w-full">
                  <EnamelBadge
                    logo={product.icon}
                    alt={product.name}
                    cache={badgeCache}
                    mode="3d"
                    variant="enamel"
                    finish={getEnamelStyle(product).finish}
                    background="keep"
                    backing={getEnamelStyle(product).backing}
                    rim={1.8}
                    gloss={0.85}
                    depth={8}
                    tilt={12}
                    yaw={0}
                    pinBack={false}
                    interactive={false}
                    shadow={false}
                    onReady={(_canvas, _capture, setYawOffset) => {
                      yawSettersRef.current[index] = setYawOffset;
                    }}
                    className="h-full w-full"
                    style={{ width: '100%', height: '100%', aspectRatio: 'auto' }}
                  />
                </div>

                {/* Quiet status indicator for Owned or In Bag */}
                {isOwned ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -top-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/30 bg-white text-[#070709] shadow-lg"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                ) : inBag ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -top-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/30 bg-[#14161a] text-white shadow-lg"
                  >
                    <ShoppingBag className="h-3 w-3" />
                  </span>
                ) : null}
              </div>

              {/* Clean floating label beneath front / hovered icons */}
              <span
                className={`font-sans text-xs font-medium tracking-wide whitespace-nowrap transition-opacity duration-200 ${
                  isActive || isHovered ? 'opacity-100 text-white' : 'opacity-0'
                }`}
              >
                {product.shortName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live Synced Caption + Direct Storefront Actions */}
      {focusedProduct && (
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-[11px] tracking-[0.12em] uppercase tabular-nums text-white/55">
              <span>
                {focusedProduct.categoryLabel}
                {focusedProduct.isFlagship ? ' · 5 apps in 1' : ' · In Forge'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-rose-400/75 line-through">
                  {formatPrice(focusedProduct.originalPrice)}
                </span>
                <span className="font-semibold text-emerald-400">
                  {formatPrice(focusedProduct.price)}
                </span>
                <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-medium tracking-[0.06em] text-emerald-300">
                  {getDiscountPercent(focusedProduct.price, focusedProduct.originalPrice)}% OFF
                </span>
              </span>
              {focusedProduct.media && focusedProduct.media.length > 0 && (
                <span>· Live walkthrough</span>
              )}
            </div>
            <p className="font-display text-2xl font-medium tracking-[-0.02em] text-white sm:text-3xl">
              {focusedProduct.name}
            </p>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-white/60">
              {focusedProduct.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous app"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.05] text-white/85 transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <SoapBubbleButton
              type="button"
              onClick={() => onSelectProduct(focusedProduct)}
              {...SUBTLE_DARK_BUBBLE}
              tint="rgba(255, 255, 255, 0.09)"
              className="group min-h-[44px] max-w-full gap-2.5 whitespace-nowrap text-[11px] font-semibold tracking-[0.07em] uppercase text-white sm:min-h-[46px] sm:gap-3 sm:text-xs sm:tracking-[0.08em]"
              style={{ color: '#ffffff', padding: '5px 7px 5px 18px' }}
            >
              <span className="truncate">
                {focusedProduct.media && focusedProduct.media.length > 0 ? (
                  <>
                    Explore {focusedProduct.shortName}
                    <span className="hidden sm:inline"> walkthrough</span>
                  </>
                ) : (
                  `View ${focusedProduct.shortName}`
                )}
              </span>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </SoapBubbleButton>

            {onAddToBag && onOpenBag && onOpenLibrary && (
              <StarBorder
                type="button"
                onClick={() => {
                  if (focusedOwned) onOpenLibrary();
                  else if (focusedInBag) onOpenBag();
                  else onAddToBag(focusedProduct.id);
                }}
                color={`rgb(${focusedGlow.rgb})`}
                speed="5s"
                thickness={1}
                innerClassName="min-h-[44px] px-4 text-xs font-medium"
              >
                {focusedOwned ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Owned</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span className="tabular-nums">
                      {focusedInBag
                        ? 'View bag'
                        : `Add · ${formatPrice(focusedProduct.price)}`}
                    </span>
                  </>
                )}
              </StarBorder>
            )}

            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setIsAutoOrbit((prev) => !prev)}
                aria-label={isAutoOrbit ? 'Pause orbit rotation' : 'Resume orbit rotation'}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.05] text-white/75 transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white cursor-pointer"
              >
                {isAutoOrbit ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5 ml-0.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next app"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.05] text-white/85 transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Interactive orbital index pills: hover to rotate smoothly, click to open walkthrough */}
          <div className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Jump to app">
            {orderedProducts.map((product, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => rotateToIndex(idx)}
                  onFocus={() => rotateToIndex(idx)}
                  onClick={() => onSelectProduct(product)}
                  aria-label={`Open ${product.name} walkthrough`}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#08080a] shadow-[0_0_18px_rgba(255,255,255,0.22)]'
                      : 'text-white/55 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isActive
                        ? '#08080a'
                        : `rgb(${getGlow(product).rgb})`,
                    }}
                  />
                  <span>{product.shortName}</span>
                </button>
              );
            })}
          </div>

          <p className="px-2 font-mono text-[10px] tracking-[0.1em] uppercase text-white/40 sm:tracking-[0.12em]">
            Drag to orbit · Tap any icon to open its walkthrough
          </p>
        </div>
      )}
    </div>
  );
});
