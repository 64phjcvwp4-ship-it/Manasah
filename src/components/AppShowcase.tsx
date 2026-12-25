import { useEffect, useState } from 'react';
import { ArrowUpRight, Maximize2, X } from 'lucide-react';
import type { MaloxieProduct } from '../data/content';

interface AppShowcaseProps {
  product: MaloxieProduct;
  onOpenDetails: (product: MaloxieProduct) => void;
  onRequestAccess: (productId: string) => void;
}

export function AppShowcase({
  product,
  onOpenDetails,
  onRequestAccess,
}: AppShowcaseProps) {
  const media = product.media ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeItem = media[activeIndex];
  const { theme } = product;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  if (!activeItem) return null;

  return (
    <section
      id={`showcase-${product.id}`}
      className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-24"
    >
      <div className="border-t border-line pt-16 space-y-8">
        {/* Header row */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={product.icon}
              alt={`${product.name} icon`}
              className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_8px_18px_rgba(22,36,27,0.16)] sm:h-16 sm:w-16"
            />
            <div className="space-y-1">
              <p className="text-xs font-semibold" style={{ color: theme.primary }}>
                In action · Real app preview
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl text-balance">
                {product.name}
              </h2>
            </div>
          </div>

          {/* Interactive view switcher tabs styled to match this app's theme */}
          <div
            role="tablist"
            aria-label={`${product.name} screens`}
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border p-1"
            style={{ backgroundColor: theme.softBg, borderColor: theme.border }}
          >
            {media.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className="min-h-[36px] whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                  style={
                    isSelected
                      ? { backgroundColor: theme.primary, color: theme.onPrimary }
                      : { color: '#37473c' }
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main display stage framed in crisp white + app-themed border */}
        <div
          className="rounded-2xl border bg-canvas p-4 shadow-[0_18px_48px_rgba(22,36,27,0.06)] sm:p-6"
          style={{ borderColor: theme.border }}
        >
          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl bg-[#0e1017]">
            {activeItem.type === 'video' ? (
              <video
                key={activeItem.src}
                src={activeItem.src}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="h-full w-full object-contain"
              />
            ) : (
              <img
                key={activeItem.src}
                src={activeItem.src}
                alt={activeItem.caption}
                className="h-full w-full object-contain"
              />
            )}

            {activeItem.type === 'image' && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="View screenshot fullscreen"
                className="absolute right-3 bottom-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/25 bg-obsidian/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-obsidian cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Expand</span>
              </button>
            )}
          </div>

          {/* Caption + actions footer inside stage */}
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl space-y-1.5">
              <p className="text-sm leading-relaxed text-ink">
                {activeItem.caption}
              </p>
              {product.languages && (
                <p className="text-xs text-muted">
                  Available in {product.languages.join(' · ')}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onRequestAccess(product.id)}
                className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-md px-5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
              >
                Join {product.shortName} waitlist
              </button>
              <button
                type="button"
                onClick={() => onOpenDetails(product)}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-md border px-4 py-2 text-xs font-medium transition-colors hover:opacity-80 cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.softBg,
                  color: theme.primary,
                }}
              >
                <span>Full features</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean thumbnail strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {media.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group overflow-hidden rounded-lg border bg-canvas text-left transition-all cursor-pointer"
                style={{
                  borderColor: isSelected ? theme.primary : '#d6e0d8',
                  backgroundColor: isSelected ? theme.softBg : '#ffffff',
                }}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#0e1017]">
                  {item.type === 'video' ? (
                    <video
                      src={item.src}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                    />
                  ) : (
                    <img
                      src={item.src}
                      alt={item.label}
                      className="h-full w-full object-cover object-top opacity-90 transition-opacity group-hover:opacity-100"
                    />
                  )}
                </div>
                <p
                  className="px-3 py-2 text-xs font-medium truncate"
                  style={{ color: isSelected ? theme.primary : '#4b5e51' }}
                >
                  {item.label}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen image lightbox */}
      {lightboxOpen && activeItem.type === 'image' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.label}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen preview"
            className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-obsidian/80 text-white transition-colors hover:bg-obsidian cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={activeItem.src}
            alt={activeItem.caption}
            className="max-h-[90svh] max-w-[94vw] rounded-xl object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
