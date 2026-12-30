import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_DARK_BUBBLE } from './soap-bubble/subtle-preset';
import { StarBorder } from './StarBorder';
import { PeekRating } from './PeekRating';
import { formatPrice, getDiscountPercent, type MaloxieProduct } from '../data/content';
import { productIdToAuraTone, triggerSurfaceAura } from '../lib/luminousPress';
import type { ProductRatingSummary } from '../lib/store';

interface AppShowcaseProps {
  product: MaloxieProduct;
  isOwned: boolean;
  inBag: boolean;
  ratingSummary?: ProductRatingSummary;
  userRating?: number;
  onRateProduct?: (productId: string, rating: number) => void;
  onOpenDetails: (product: MaloxieProduct) => void;
  onBuyNow: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onOpenBag: () => void;
  onOpenLibrary: () => void;
  showSpecsButton?: boolean;
}

export function AppShowcase({
  product,
  isOwned,
  inBag,
  ratingSummary,
  userRating = 0,
  onRateProduct,
  onOpenDetails,
  onBuyNow,
  onAddToBag,
  onOpenBag,
  onOpenLibrary,
  showSpecsButton = true,
}: AppShowcaseProps) {
  const media = product.media ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameCardRef = useRef<HTMLDivElement | null>(null);

  const activeItem = media[activeIndex];
  const { theme } = product;
  const auraTone = productIdToAuraTone(product.id);

  const pulseFrame = useCallback(() => {
    const el = frameCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    triggerSurfaceAura(el, {
      clientX: rect.left + rect.width * 0.5,
      clientY: rect.bottom - 18,
      tone: auraTone,
    });
  }, [auraTone]);

  const handleStep = useCallback(
    (delta: number) => {
      setIsVideoPaused(false);
      setActiveIndex((prev) => (prev + delta + media.length) % media.length);
      pulseFrame();
    },
    [media.length, pulseFrame]
  );

  const handleSelect = (index: number) => {
    if (index === activeIndex) return;
    setIsVideoPaused(false);
    setActiveIndex(index);
    pulseFrame();
  };

  const toggleVideoPlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsVideoPaused(false);
    } else {
      el.pause();
      setIsVideoPaused(true);
    }
  };

  useEffect(() => {
    const el = videoRef.current;
    if (!el || activeItem?.type !== 'video') return;

    let isVisible = true;

    const syncPlayback = () => {
      if (!el) return;
      if (document.hidden || !isVisible || isVideoPaused) {
        el.pause();
      } else {
        el.play().catch(() => {});
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              syncPlayback();
            },
            { rootMargin: '80px 0px' }
          )
        : null;
    observer?.observe(el);

    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [activeItem?.src, activeItem?.type, isVideoPaused]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxOpen(false);
      if (event.key === 'ArrowRight') handleStep(1);
      if (event.key === 'ArrowLeft') handleStep(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, handleStep]);

  if (!activeItem) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id={`showcase-${product.id}`}
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl overflow-x-clip px-4 py-10 sm:px-10 sm:py-16"
    >
      <div className="space-y-12">
        {/* Editorial Section Masthead */}
        <div className="maloxie-wt-stage flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <img
              src={product.icon}
              alt={`${product.name} icon`}
              className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)] sm:h-16 sm:w-16"
            />
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/55">
                Product walkthrough · Remastered live capture
                {ratingSummary && ratingSummary.count > 0 && (
                  <span className="ml-2 inline-flex items-center gap-1 align-middle text-amber-300">
                    <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                    <span className="tabular-nums">
                      {ratingSummary.average.toFixed(1)} ({ratingSummary.count})
                    </span>
                  </span>
                )}
              </p>
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-white sm:text-4xl text-balance">
                {product.name}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-white/60 sm:text-[15px]">
                {product.tagline} {product.summary}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-mono text-[11px] tabular-nums tracking-[0.1em] uppercase text-white/50 mr-1">
              {pad(activeIndex + 1)} / {pad(media.length)}
            </span>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.05] text-white transition-colors hover:border-white/35 hover:bg-white/[0.12] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.05] text-white transition-colors hover:border-white/35 hover:bg-white/[0.12] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Premium Split Studio Showcase */}
        <div
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10"
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') handleStep(1);
            if (event.key === 'ArrowLeft') handleStep(-1);
          }}
        >
          {/* Left: Precision Hardware/Studio Display Frame with Subtle Ambient Halo */}
          <div className="maloxie-wt-stage relative lg:col-span-8 flex flex-col justify-center">
            {/* Soft ambient glow derived from the app's own icon palette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-[34px] opacity-40 blur-2xl transition-colors duration-500"
              style={{
                background: `radial-gradient(circle at 30% 25%, ${theme.primary}44, transparent 62%), radial-gradient(circle at 80% 80%, ${theme.primary}22, transparent 58%)`,
              }}
            />

            <div
              ref={frameCardRef}
              data-aura-surface=""
              data-aura-tone={auraTone}
              className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white/15 bg-[#12151d] p-2 shadow-[0_34px_80px_-24px_rgba(20,25,22,0.42)] ring-1 ring-black/40 sm:rounded-[26px] sm:p-3.5"
            >
              {/* Opening specular glass glint */}
              <div
                aria-hidden="true"
                className="maloxie-wt-glint pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3 bg-gradient-to-r from-transparent via-white/[0.10] to-transparent"
              />
              {/* Subtle studio frame chrome bar */}
              <div className="flex items-center justify-between gap-3 px-2.5 pb-2.5 pt-0.5 text-[11px] font-mono text-white/60">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-white/22" />
                    <span className="h-2 w-2 rounded-full bg-white/22" />
                    <span className="h-2 w-2 rounded-full bg-white/22" />
                  </span>
                  <span className="ml-2 truncate tracking-[0.06em] uppercase text-white/75">
                    {product.name} — {activeItem.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeItem.type === 'video' && (
                    <button
                      type="button"
                      onClick={toggleVideoPlay}
                      aria-label={isVideoPaused ? 'Play video' : 'Pause video'}
                      className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 text-[10px] font-medium tracking-[0.08em] uppercase text-white/90 transition-colors hover:bg-white/20 cursor-pointer"
                    >
                      {isVideoPaused ? (
                        <>
                          <Play className="h-3 w-3" />
                          <span>Play</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-3 w-3" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Expand preview fullscreen"
                    className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 text-[10px] font-medium tracking-[0.08em] uppercase text-white/90 transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>Expand</span>
                  </button>
                </div>
              </div>

              {/* Crisp media screen viewport */}
              <div className="relative flex aspect-[16/10] w-full flex-1 items-center justify-center overflow-hidden rounded-[18px] bg-[#0a0c12] ring-1 ring-white/10">
                {activeItem.type === 'video' ? (
                  <video
                    ref={videoRef}
                    key={activeItem.src}
                    src={activeItem.src}
                    poster={activeItem.poster}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    onClick={toggleVideoPlay}
                    className="maloxie-frame-enter h-full w-full cursor-pointer object-contain"
                  />
                ) : (
                  <img
                    key={activeItem.src}
                    src={activeItem.src}
                    alt={activeItem.caption}
                    decoding="async"
                    onClick={() => setLightboxOpen(true)}
                    className="maloxie-frame-enter h-full w-full cursor-zoom-in object-contain transition-transform duration-500 ease-out hover:scale-[1.01]"
                  />
                )}

                {/* Delicate top glass reflection line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
              </div>

              {/* Subtle bottom studio metadata strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pt-2.5 text-[11px] font-mono text-white/55">
                <span>
                  {activeItem.type === 'video'
                    ? 'Remastered live capture · 30fps loop'
                    : 'Remastered high-clarity iPad capture'}
                </span>
                <span className="tabular-nums">
                  Frame {pad(activeIndex + 1)} of {pad(media.length)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Frosted Obsidian Walkthrough Board */}
          <div
            data-aura-surface=""
            data-aura-tone={auraTone}
            className="maloxie-wt-panel flex flex-col justify-between rounded-[22px] border border-white/[0.11] p-5 sm:rounded-[26px] sm:p-8 lg:col-span-4"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(16,16,19,0.82) 38%, rgba(9,9,11,0.98) 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
            }}
          >
            <div key={activeItem.id} className="maloxie-copy-enter space-y-6">
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-white/55">
                  {pad(activeIndex + 1)} · {activeItem.label}
                </p>
                <h3 className="font-display text-2xl font-medium leading-tight tracking-tight text-white sm:text-[30px] text-balance">
                  {activeItem.title ?? activeItem.label}
                </h3>
                <p className="text-sm leading-relaxed text-white/65">
                  {activeItem.description ?? activeItem.caption}
                </p>
              </div>

              {activeItem.details && activeItem.details.length > 0 && (
                <div className="divide-y divide-white/[0.08] border-t border-white/[0.09]">
                  {activeItem.details.map((detail) => (
                    <div key={detail.heading} className="flex items-start gap-3 py-4 last:pb-0">
                      <span
                        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.07] text-white"
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <div className="space-y-1">
                        <h4 className="font-sans text-xs font-semibold tracking-[0.04em] uppercase text-white/90">
                          {detail.heading}
                        </h4>
                        <p className="text-[13px] leading-relaxed text-white/58">
                          {detail.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom purchase actions */}
            <div className="mt-8 space-y-3 border-t border-white/[0.09] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/50">
                    {product.priceLabel} license
                  </span>
                  <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                    {getDiscountPercent(product.price, product.originalPrice)}% OFF
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-sm line-through tabular-nums text-rose-400/75">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="font-sans text-2xl font-semibold tabular-nums text-emerald-400">
                    {formatPrice(product.price)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {isOwned ? (
                  <SoapBubbleButton
                    type="button"
                    onClick={onOpenLibrary}
                    {...SUBTLE_DARK_BUBBLE}
                    tint="rgba(255, 255, 255, 0.08)"
                    className="group min-h-[44px] flex-1 justify-between gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.06em] uppercase text-white"
                    style={{ color: '#ffffff', padding: '6px 8px 6px 20px' }}
                  >
                    <span>Owned · Open library</span>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </SoapBubbleButton>
                ) : (
                  <>
                    <SoapBubbleButton
                      type="button"
                      onClick={() => onBuyNow(product.id)}
                      {...SUBTLE_DARK_BUBBLE}
                      tint="rgba(255, 255, 255, 0.1)"
                      className="group min-h-[44px] flex-1 justify-between gap-2 whitespace-nowrap text-xs font-semibold tracking-[0.06em] uppercase text-white"
                      style={{ color: '#ffffff', padding: '6px 8px 6px 20px' }}
                    >
                      <span>Buy {product.shortName}</span>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </SoapBubbleButton>

                    <StarBorder
                      type="button"
                      onClick={() => (inBag ? onOpenBag() : onAddToBag(product.id))}
                      aria-label={inBag ? 'View bag' : `Add ${product.name} to bag`}
                      color={theme.primary}
                      speed="5.2s"
                      thickness={1}
                      innerClassName="min-h-[42px] px-4 text-xs font-medium"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{inBag ? 'Bag' : 'Add'}</span>
                    </StarBorder>
                  </>
                )}

                {showSpecsButton && (
                  <button
                    type="button"
                    onClick={() => onOpenDetails(product)}
                    className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full border border-white/[0.15] bg-white/[0.05] px-4 py-2 text-xs font-medium text-white/85 transition-colors hover:bg-white/[0.12] hover:text-white cursor-pointer"
                  >
                    <span>Specs</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {isOwned && onRateProduct && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.10] bg-white/[0.04] px-3.5 py-2.5">
                  <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-white/55">
                    Rate {product.shortName}
                  </span>
                  <PeekRating
                    value={userRating}
                    onChange={(next) => onRateProduct(product.id, next)}
                    color={theme.primary}
                    size="sm"
                    tone="dark"
                    label={`Rate ${product.name}`}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Curated Filmstrip Thumbnail Selector */}
        <div className="maloxie-wt-strip space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
              Select a screen to inspect
            </p>
            {product.languages && (
              <p className="hidden text-xs text-white/45 sm:block">
                {product.languages.join(' · ')}
              </p>
            )}
          </div>

          <div
            className={`flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:overflow-visible lg:pb-0 ${
              media.length <= 7 || media.length % 7 === 0
                ? 'lg:grid-cols-7'
                : 'lg:grid-cols-6'
            }`}
          >
            {media.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  aria-pressed={isSelected}
                  className={`group snap-start shrink-0 w-[164px] lg:w-auto overflow-hidden rounded-2xl border p-1.5 text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-white/35 bg-white/[0.10] -translate-y-0.5 shadow-[0_12px_28px_rgba(0,0,0,0.55)]'
                      : 'border-white/[0.09] bg-white/[0.03] hover:border-white/20 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0a0c12]">
                    {item.type === 'video' ? (
                      <>
                        <img
                          src={item.poster ?? item.src}
                          alt={item.label}
                          loading="lazy"
                          decoding="async"
                          className={`h-full w-full object-cover transition-all duration-300 ${
                            isSelected ? 'opacity-100 scale-[1.02]' : 'opacity-70 group-hover:opacity-100'
                          }`}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center bg-black/25"
                        >
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#09090b] shadow-md">
                            <Play className="h-3 w-3 fill-current ml-0.5" />
                          </span>
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.src}
                        alt={item.label}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover object-top transition-all duration-300 ${
                          isSelected ? 'opacity-100 scale-[1.02]' : 'opacity-70 group-hover:opacity-100'
                        }`}
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2">
                    <span
                      className={`truncate text-[11px] font-medium ${
                        isSelected ? 'text-white' : 'text-white/55'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-white/40">
                      {pad(idx + 1)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox supporting both images and the launch film */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-obsidian/94 p-4 backdrop-blur-lg sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title ?? activeItem.label}
          onClick={() => setLightboxOpen(false)}
        >
          <div className="flex w-full max-w-6xl items-center justify-between gap-4 text-white">
            <div className="min-w-0">
              <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/60">
                {pad(activeIndex + 1)} / {pad(media.length)} · {activeItem.label}
              </p>
              <p className="truncate font-display text-xl font-medium sm:text-2xl">
                {activeItem.title ?? activeItem.label}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen preview"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="relative flex w-full max-w-6xl items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous screen"
              className="hidden sm:inline-flex h-11 w-11 shrink-0 mr-4 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c12] shadow-2xl">
              {activeItem.type === 'video' ? (
                <video
                  key={activeItem.src}
                  src={activeItem.src}
                  poster={activeItem.poster}
                  autoPlay
                  loop
                  controls
                  muted
                  playsInline
                  className="max-h-[70svh] max-w-[92vw] object-contain sm:max-h-[76svh] sm:max-w-[82vw]"
                />
              ) : (
                <img
                  src={activeItem.src}
                  alt={activeItem.caption}
                  className="max-h-[70svh] max-w-[92vw] object-contain sm:max-h-[76svh] sm:max-w-[82vw]"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next screen"
              className="hidden sm:inline-flex h-11 w-11 shrink-0 ml-4 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="flex sm:hidden items-center justify-center gap-4" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <p className="max-w-2xl text-center text-xs leading-relaxed text-white/70 sm:text-sm">
            {activeItem.description ?? activeItem.caption}
          </p>
        </div>
      )}
    </section>
  );
}
