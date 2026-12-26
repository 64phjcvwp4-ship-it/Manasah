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
  X,
} from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_LIGHT_BUBBLE } from './soap-bubble/subtle-preset';
import { formatPrice, type MaloxieProduct } from '../data/content';

interface AppShowcaseProps {
  product: MaloxieProduct;
  isOwned: boolean;
  inBag: boolean;
  onOpenDetails: (product: MaloxieProduct) => void;
  onBuyNow: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onOpenBag: () => void;
  onOpenLibrary: () => void;
}

export function AppShowcase({
  product,
  isOwned,
  inBag,
  onOpenDetails,
  onBuyNow,
  onAddToBag,
  onOpenBag,
  onOpenLibrary,
}: AppShowcaseProps) {
  const media = product.media ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeItem = media[activeIndex];
  const { theme } = product;

  const handleStep = useCallback(
    (delta: number) => {
      setIsVideoPaused(false);
      setActiveIndex((prev) => (prev + delta + media.length) % media.length);
    },
    [media.length]
  );

  const handleSelect = (index: number) => {
    setIsVideoPaused(false);
    setActiveIndex(index);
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
      className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-28"
    >
      <div className="border-t border-line pt-16 space-y-12">
        {/* Editorial Section Masthead */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <img
              src={product.icon}
              alt={`${product.name} icon`}
              className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_14px_26px_rgba(20,25,22,0.18)] sm:h-16 sm:w-16"
            />
            <div className="space-y-1.5">
              <p
                className="font-mono text-[11px] tracking-[0.14em] uppercase"
                style={{ color: theme.primary }}
              >
                Product walkthrough · Remastered live capture
              </p>
              <h2 className="font-display text-4xl font-medium tracking-tight text-forest sm:text-5xl text-balance">
                {product.name}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
                {product.tagline} Explore each screen below to see how check-ins, streaks, calendars, coaching, and languages fit together.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-mono text-[11px] tabular-nums tracking-[0.1em] uppercase text-muted mr-1">
              {pad(activeIndex + 1)} / {pad(media.length)}
            </span>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-forest transition-colors hover:border-forest cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-forest transition-colors hover:border-forest cursor-pointer"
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
          <div className="relative lg:col-span-8 flex flex-col justify-center">
            {/* Soft ambient glow derived from the app's own icon palette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-[34px] opacity-40 blur-2xl transition-colors duration-500"
              style={{
                background: `radial-gradient(circle at 30% 25%, ${theme.primary}38, transparent 62%), radial-gradient(circle at 80% 80%, #5eead424, transparent 58%)`,
              }}
            />

            <div className="relative flex h-full flex-col overflow-hidden rounded-[26px] border border-white/15 bg-[#12151d] p-2.5 shadow-[0_34px_80px_-24px_rgba(20,25,22,0.42)] ring-1 ring-black/40 sm:p-3.5">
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
                    className="h-full w-full cursor-pointer object-contain"
                  />
                ) : (
                  <img
                    key={activeItem.src}
                    src={activeItem.src}
                    alt={activeItem.caption}
                    onClick={() => setLightboxOpen(true)}
                    className="h-full w-full cursor-zoom-in object-contain transition-transform duration-500 ease-out hover:scale-[1.01]"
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
                    ? 'Remastered 1600p · 30fps loop'
                    : 'Remastered high-clarity iPad capture'}
                </span>
                <span className="tabular-nums">
                  Frame {pad(activeIndex + 1)} of {pad(media.length)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Detailed Editorial Walkthrough Panel */}
          <div
            className="flex flex-col justify-between rounded-[26px] border p-6 sm:p-8 lg:col-span-4"
            style={{
              backgroundColor: theme.softBg,
              borderColor: theme.border,
            }}
          >
            <div className="space-y-6">
              <div className="space-y-2.5">
                <p
                  className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase"
                  style={{ color: theme.primary }}
                >
                  {pad(activeIndex + 1)} · {activeItem.label}
                </p>
                <h3 className="font-display text-2xl font-medium leading-tight tracking-tight text-forest sm:text-[30px] text-balance">
                  {activeItem.title ?? activeItem.label}
                </h3>
                <p className="text-sm leading-relaxed text-ink/80">
                  {activeItem.description ?? activeItem.caption}
                </p>
              </div>

              {activeItem.details && activeItem.details.length > 0 && (
                <div
                  className="divide-y border-t"
                  style={{ borderColor: theme.border }}
                >
                  {activeItem.details.map((detail, idx) => (
                    <div
                      key={detail.heading}
                      className="space-y-1 py-4 last:pb-0"
                      style={{ borderColor: theme.border }}
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className="font-mono text-[10px] tabular-nums tracking-[0.1em]"
                          style={{ color: theme.primary }}
                        >
                          0{idx + 1}
                        </span>
                        <h4 className="font-sans text-xs font-semibold tracking-[0.04em] uppercase text-forest">
                          {detail.heading}
                        </h4>
                      </div>
                      <p className="pl-6 text-[13px] leading-relaxed text-muted">
                        {detail.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom purchase actions */}
            <div
              className="mt-8 space-y-3 border-t pt-6"
              style={{ borderColor: theme.border }}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {product.priceLabel} license
                </span>
                <span
                  className="font-display text-2xl font-medium tabular-nums"
                  style={{ color: theme.primary }}
                >
                  {formatPrice(product.price)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {isOwned ? (
                  <SoapBubbleButton
                    type="button"
                    onClick={onOpenLibrary}
                    {...SUBTLE_LIGHT_BUBBLE}
                    tint={`${theme.primary}12`}
                    className="group min-h-[44px] flex-1 justify-between gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.06em] uppercase"
                    style={{ color: theme.primary, padding: '6px 8px 6px 20px' }}
                  >
                    <span>Owned · Open library</span>
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white/45"
                      style={{ borderColor: `${theme.primary}40` }}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </SoapBubbleButton>
                ) : (
                  <>
                    <SoapBubbleButton
                      type="button"
                      onClick={() => onBuyNow(product.id)}
                      {...SUBTLE_LIGHT_BUBBLE}
                      tint={`${theme.primary}14`}
                      className="group min-h-[44px] flex-1 justify-between gap-2 whitespace-nowrap text-xs font-semibold tracking-[0.06em] uppercase"
                      style={{ color: theme.primary, padding: '6px 8px 6px 20px' }}
                    >
                      <span>Buy {product.shortName}</span>
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white/45"
                        style={{ borderColor: `${theme.primary}40` }}
                      >
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </SoapBubbleButton>

                    <button
                      type="button"
                      onClick={() => (inBag ? onOpenBag() : onAddToBag(product.id))}
                      aria-label={inBag ? 'View bag' : `Add ${product.name} to bag`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border bg-surface px-4 py-2 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer"
                      style={{ borderColor: theme.border, color: theme.primary }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{inBag ? 'Bag' : 'Add'}</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => onOpenDetails(product)}
                  className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full border bg-surface px-4 py-2 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer"
                  style={{ borderColor: theme.border, color: theme.primary }}
                >
                  <span>Specs</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Curated Filmstrip Thumbnail Selector */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
              Select a screen to inspect
            </p>
            {product.languages && (
              <p className="hidden text-xs text-muted sm:block">
                {product.languages.join(' · ')}
              </p>
            )}
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0">
            {media.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  aria-pressed={isSelected}
                  className={`group snap-start shrink-0 w-[164px] lg:w-auto overflow-hidden rounded-2xl border p-1.5 text-left transition-all duration-200 cursor-pointer ${
                    isSelected ? 'shadow-[0_14px_30px_-14px_rgba(91,55,196,0.35)] -translate-y-0.5' : 'hover:-translate-y-0.5'
                  }`}
                  style={{
                    borderColor: isSelected ? theme.primary : '#dbdfda',
                    backgroundColor: isSelected ? theme.softBg : '#f8f9f7',
                  }}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0a0c12]">
                    {item.type === 'video' ? (
                      <>
                        <img
                          src={item.poster ?? item.src}
                          alt={item.label}
                          className={`h-full w-full object-cover transition-all duration-300 ${
                            isSelected ? 'opacity-100 scale-[1.02]' : 'opacity-80 group-hover:opacity-100'
                          }`}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center bg-black/20"
                        >
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-forest shadow-md">
                            <Play className="h-3 w-3 fill-current ml-0.5" />
                          </span>
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.src}
                        alt={item.label}
                        className={`h-full w-full object-cover object-top transition-all duration-300 ${
                          isSelected ? 'opacity-100 scale-[1.02]' : 'opacity-80 group-hover:opacity-100'
                        }`}
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2">
                    <span
                      className="truncate text-[11px] font-medium"
                      style={{ color: isSelected ? theme.primary : '#4d544f' }}
                    >
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-muted">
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
                  className="max-h-[76svh] max-w-[82vw] object-contain"
                />
              ) : (
                <img
                  src={activeItem.src}
                  alt={activeItem.caption}
                  className="max-h-[76svh] max-w-[82vw] object-contain"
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

          <p className="max-w-2xl text-center text-xs leading-relaxed text-white/70 sm:text-sm">
            {activeItem.description ?? activeItem.caption}
          </p>
        </div>
      )}
    </section>
  );
}
