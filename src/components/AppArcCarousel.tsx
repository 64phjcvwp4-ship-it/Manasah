import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_LIGHT_BUBBLE } from './soap-bubble/subtle-preset';
import { formatPrice, type MaloxieProduct } from '../data/content';

interface AppArcCarouselProps {
  products: MaloxieProduct[];
  onSelectProduct: (product: MaloxieProduct) => void;
}

/**
 * Displays the six Maloxie app icons along a sweeping 3D concave arc
 * matching the curved floating showcase layout, keeping every icon
 * sharp, interactive, and harmonized with the editorial stone palette.
 */
export function AppArcCarousel({
  products,
  onSelectProduct,
}: AppArcCarouselProps) {
  // Default focus to Maloxie Forge (if present), otherwise first app.
  const forgeIndex = Math.max(
    0,
    products.findIndex((p) => p.isFlagship)
  );
  const [activeIndex, setActiveIndex] = useState(forgeIndex);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const focusedIndex = hoveredIndex ?? activeIndex;
  const focusedProduct = products[focusedIndex] ?? products[0];

  const handleStep = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + products.length) % products.length);
  };

  // Symmetrical concave arc order: center Forge naturally between the 5 companion apps.
  const orderedIndices = [
    products.findIndex((p) => p.id === 'habit'),
    products.findIndex((p) => p.id === 'meal'),
    products.findIndex((p) => p.id === 'workout'),
    products.findIndex((p) => p.id === 'forge'),
    products.findIndex((p) => p.id === 'body'),
    products.findIndex((p) => p.id === 'study'),
  ].filter((idx) => idx >= 0);

  const displayOrder =
    orderedIndices.length === products.length
      ? orderedIndices
      : products.map((_, idx) => idx);

  return (
    <div className="w-full space-y-8">
      {/* Desktop & tablet: sweeping 3D concave ribbon */}
      <div
        className="relative hidden md:flex h-[270px] w-full items-center justify-center overflow-visible"
        style={{ perspective: '1150px' }}
        onMouseLeave={() => setHoveredIndex(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') handleStep(1);
          if (event.key === 'ArrowLeft') handleStep(-1);
        }}
      >
        <div
          className="relative h-full w-full flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {displayOrder.map((productIndex, slotIndex) => {
            const product = products[productIndex];
            const pos = slotIndex - (displayOrder.length - 1) / 2; // -2.5 .. +2.5
            const absPos = Math.abs(pos);
            const isFocused = focusedIndex === productIndex;
            const isHovered = hoveredIndex === productIndex;

            // Concave ribbon geometry echoing the curved showcase arc
            const tx = pos * 158;
            const ty = -Math.pow(absPos, 1.55) * 6 + (isFocused ? -12 : 0);
            const tz = isFocused
              ? 120
              : Math.pow(absPos, 1.45) * 34;
            const ry = isFocused ? 0 : -pos * 12.5;
            const scale = isHovered ? 1.1 : isFocused ? 1.06 : 1 - absPos * 0.025;

            return (
              <button
                key={product.id}
                type="button"
                onMouseEnter={() => setHoveredIndex(productIndex)}
                onFocus={() => setActiveIndex(productIndex)}
                onClick={() => {
                  setActiveIndex(productIndex);
                  onSelectProduct(product);
                }}
                aria-label={`Open ${product.name}`}
                className="group absolute flex h-[176px] w-[148px] flex-col items-center justify-center gap-3 rounded-[28px] border p-4 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform motion-reduce:transition-none cursor-pointer focus-visible:outline-offset-4"
                style={{
                  transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                  zIndex: isFocused ? 30 : Math.round(10 + absPos * 3),
                  backgroundColor: isFocused ? product.theme.softBg : '#f8f9f7',
                  borderColor: isFocused ? product.theme.primary : '#dbdfda',
                  boxShadow: isFocused
                    ? `0 26px 52px -12px rgba(20, 25, 22, 0.22), 0 0 0 1px ${product.theme.border}`
                    : '0 16px 36px -14px rgba(20, 25, 22, 0.14)',
                }}
              >
                <img
                  src={product.icon}
                  alt={product.name}
                  className="h-24 w-24 object-contain drop-shadow-[0_10px_20px_rgba(20,25,22,0.18)] transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  className="font-sans text-xs font-semibold tracking-wide whitespace-nowrap"
                  style={{ color: product.theme.primary }}
                >
                  {product.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile: swipeable horizontal 3D-tilted card ribbon */}
      <div className="flex md:hidden gap-3.5 overflow-x-auto pb-3 px-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {displayOrder.map((productIndex) => {
          const product = products[productIndex];
          const isActive = activeIndex === productIndex;
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => {
                setActiveIndex(productIndex);
                onSelectProduct(product);
              }}
              aria-label={`Open ${product.name}`}
              className="snap-center shrink-0 flex w-[132px] flex-col items-center justify-center gap-2.5 rounded-[24px] border p-4 transition-colors cursor-pointer"
              style={{
                backgroundColor: isActive ? product.theme.softBg : '#f8f9f7',
                borderColor: isActive ? product.theme.primary : '#dbdfda',
                boxShadow: '0 12px 26px -12px rgba(20, 25, 22, 0.14)',
              }}
            >
              <img
                src={product.icon}
                alt={product.name}
                className="h-20 w-20 object-contain drop-shadow-[0_8px_16px_rgba(20,25,22,0.18)]"
              />
              <span
                className="text-xs font-semibold tracking-wide"
                style={{ color: product.theme.primary }}
              >
                {product.shortName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quiet live editorial caption bar beneath the curved arc */}
      {focusedProduct && (
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <div className="space-y-1.5">
            <p
              className="font-mono text-[11px] tracking-[0.12em] uppercase tabular-nums"
              style={{ color: focusedProduct.theme.primary }}
            >
              {focusedProduct.categoryLabel}
              {focusedProduct.isFlagship ? ' · 5 apps in 1' : ' · In Forge'}
              {' · '}
              {formatPrice(focusedProduct.price)}
            </p>
            <p className="font-display text-2xl font-medium text-forest sm:text-3xl">
              {focusedProduct.name}
            </p>
            <p className="text-sm leading-relaxed text-muted">
              {focusedProduct.tagline}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous app"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-forest transition-colors hover:border-forest cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <SoapBubbleButton
              type="button"
              onClick={() => onSelectProduct(focusedProduct)}
              {...SUBTLE_LIGHT_BUBBLE}
              tint={`${focusedProduct.theme.primary}12`}
              className="group min-h-[44px] gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.08em] uppercase"
              style={{ color: focusedProduct.theme.primary, padding: '6px 8px 6px 22px' }}
            >
              <span>Inspect {focusedProduct.shortName}</span>
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border bg-white/45"
                style={{ borderColor: `${focusedProduct.theme.primary}40` }}
              >
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </SoapBubbleButton>

            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next app"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-forest transition-colors hover:border-forest cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
