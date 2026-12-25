import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { STANDALONE_PRODUCTS, type MaloxieProduct } from '../data/content';

interface ReaderDrawerProps {
  product: MaloxieProduct | null;
  onClose: () => void;
  onSelectProduct: (product: MaloxieProduct) => void;
  onRequestAccess: (productId: string) => void;
}

export function ReaderDrawer({
  product,
  onClose,
  onSelectProduct,
  onRequestAccess,
}: ReaderDrawerProps) {
  const [mediaIndex, setMediaIndex] = useState(0);

  useEffect(() => {
    setMediaIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const { theme } = product;
  const media = product.media ?? [];
  const activeMedia = media[mediaIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Crisp white drawer panel themed to the selected app */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-line bg-canvas px-6 py-8 text-ink shadow-2xl sm:px-10 sm:py-10">
        <div
          className="flex items-start justify-between gap-6 border-b pb-7"
          style={{ borderColor: theme.border }}
        >
          <div className="flex items-center gap-5">
            <img
              src={product.icon}
              alt={`${product.name} icon`}
              className="h-16 w-16 shrink-0 object-contain drop-shadow-[0_10px_20px_rgba(22,36,27,0.18)] sm:h-20 sm:w-20"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted">
                <span className="font-semibold" style={{ color: theme.primary }}>
                  {product.categoryLabel}
                </span>
                {!product.isFlagship && (
                  <>
                    <span className="mx-2 text-line" aria-hidden="true">·</span>
                    <span>Included in Forge</span>
                  </>
                )}
              </p>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl text-balance">
                {product.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line text-muted transition-colors hover:border-forest hover:text-forest cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-8 py-8">
          {activeMedia && (
            <div className="space-y-3">
              <div
                className="aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#0e1017]"
                style={{ borderColor: theme.border }}
              >
                {activeMedia.type === 'video' ? (
                  <video
                    key={activeMedia.src}
                    src={activeMedia.src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <img
                    key={activeMedia.src}
                    src={activeMedia.src}
                    alt={activeMedia.caption}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {media.map((item, idx) => {
                  const isActive = idx === mediaIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMediaIndex(idx)}
                      className="rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
                      style={
                        isActive
                          ? {
                              backgroundColor: theme.primary,
                              borderColor: theme.primary,
                              color: theme.onPrimary,
                            }
                          : {
                              backgroundColor: theme.softBg,
                              borderColor: theme.border,
                              color: theme.primary,
                            }
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs leading-relaxed text-muted">
                {activeMedia.caption}
              </p>
            </div>
          )}

          <p className="text-base leading-relaxed text-ink sm:text-lg">
            {product.description}
          </p>

          {/* App-themed highlight band */}
          <div
            className="grid grid-cols-3 gap-4 rounded-xl border p-5"
            style={{ backgroundColor: theme.softBg, borderColor: theme.border }}
          >
            {product.highlights.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-xs text-muted">{item.label}</p>
                <p
                  className="font-display text-base font-semibold tabular-nums"
                  style={{ color: theme.primary }}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold text-ink">
              What you get
            </h3>
            <ul className="space-y-3.5 text-sm leading-relaxed text-muted">
              {product.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: theme.primary }}
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {product.isFlagship && (
            <div className="space-y-4 border-t border-line pt-6">
              <h3 className="font-display text-sm font-semibold text-ink">
                All five apps inside Forge
              </h3>
              <div className="grid grid-cols-5 gap-3">
                {STANDALONE_PRODUCTS.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onSelectProduct(app)}
                    className="group flex flex-col items-center gap-2 rounded-lg p-2 text-center transition-colors hover:bg-canvas-soft cursor-pointer"
                  >
                    <img
                      src={app.icon}
                      alt={`${app.name} icon`}
                      className="h-12 w-12 object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="text-xs font-medium text-muted group-hover:text-ink">
                      {app.shortName}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <button
            type="button"
            onClick={() => onRequestAccess(product.id)}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
          >
            Join waitlist for {product.shortName}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center whitespace-nowrap text-xs font-medium text-muted transition-colors hover:text-ink cursor-pointer"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
