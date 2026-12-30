import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { AppShowcase } from './AppShowcase';
import { EnamelBadge } from './enamel-badge';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_DARK_BUBBLE } from './soap-bubble/subtle-preset';
import { StarBorder } from './StarBorder';
import { PeekRating } from './PeekRating';
import { ReviewsPanel } from './ReviewsPanel';
import { productIdToAuraTone } from '../lib/luminousPress';
import type { ProductRatingSummary, PublicReview, UserAccount } from '../lib/store';
import {
  FORGE_ORIGINAL_SAVINGS,
  FORGE_PRODUCT,
  FORGE_SAVINGS,
  MALOXIE_PRODUCTS,
  SALE_EXPIRES_SHORT,
  STANDALONE_ORIGINAL_TOTAL,
  STANDALONE_PRODUCTS,
  SUBSCRIPTION_PLANS,
  formatPrice,
  getDiscountPercent,
  getSavings,
  type MaloxieProduct,
} from '../data/content';

interface ProductWalkthroughPageProps {
  product: MaloxieProduct;
  isOwned: boolean;
  isViaForge: boolean;
  inBag: boolean;
  ownsForge: boolean;
  bagCount: number;
  ownedIds: Set<string>;
  account: UserAccount | null;
  ratingSummary?: ProductRatingSummary;
  userReview?: PublicReview;
  userRating?: number;
  onRateProduct?: (productId: string, rating: number) => void;
  onSaveReview: (productId: string, rating: number, comment: string) => Promise<void>;
  onDeleteReview: (productId: string) => Promise<void>;
  onRequestSignIn: () => void;
  onBack: () => void;
  onSelectProduct: (product: MaloxieProduct) => void;
  onBuyNow: (id: string) => void;
  onAddToBag: (id: string) => void;
  onOpenBag: () => void;
  onOpenLibrary: () => void;
}

/**
 * Dedicated full-screen product walkthrough & purchase page shown only when
 * a visitor clicks an app icon, card, or "Explore walkthrough" trigger.
 */
export function ProductWalkthroughPage({
  product,
  isOwned,
  isViaForge,
  inBag,
  ownsForge,
  bagCount,
  ownedIds,
  account,
  ratingSummary,
  userReview,
  userRating = 0,
  onRateProduct,
  onSaveReview,
  onDeleteReview,
  onRequestSignIn,
  onBack,
  onSelectProduct,
  onBuyNow,
  onAddToBag,
  onOpenBag,
  onOpenLibrary,
}: ProductWalkthroughPageProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product.id, onBack]);

  const hasMedia = Boolean(product.media && product.media.length > 0);
  const { theme } = product;
  const auraTone = productIdToAuraTone(product.id);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#050506] text-white">
      {/* Sticky Minimal Walkthrough Navigation Bar */}
      <header className="maloxie-wt-header sticky top-0 z-40 border-b border-white/[0.09] bg-[#050506]/88 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-10 sm:py-3.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.14] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white cursor-pointer sm:gap-2 sm:px-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to apps</span>
          </button>

          {/* Quick switcher across all 6 Maloxie apps */}
          <nav
            aria-label="Switch app walkthrough"
            className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.10] bg-white/[0.04] p-1"
          >
            {MALOXIE_PRODUCTS.map((item) => {
              const isActive = item.id === product.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-[#070709] shadow-sm'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <img
                    src={item.icon}
                    alt=""
                    aria-hidden="true"
                    className="h-4 w-4 object-contain"
                  />
                  <span>{item.shortName}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#08080a] transition-opacity hover:opacity-90 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag{bagCount > 0 ? ` (${bagCount})` : ''}</span>
          </button>
        </div>

        {/* Mobile quick app switcher strip */}
        <div className="flex md:hidden gap-1.5 overflow-x-auto border-t border-white/[0.07] px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MALOXIE_PRODUCTS.map((item) => {
            const isActive = item.id === product.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#070709]'
                    : 'border border-white/[0.10] bg-white/[0.04] text-white/68'
                }`}
              >
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4 object-contain"
                />
                <span>{item.shortName}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Subtle top ambient color halo matched to selected app */}
      <div key={product.id} className="relative">
        <div
          aria-hidden="true"
          className="maloxie-wt-halo pointer-events-none absolute inset-x-0 top-0 h-[520px] blur-3xl"
          style={{
            background: `radial-gradient(ellipse 68% 58% at 50% 0%, ${theme.primary}66 0%, transparent 72%)`,
          }}
        />

        {hasMedia ? (
          /* Apps with real remastered screenshots & videos (Habit Tracker, Meal Planner, Workout) */
          <div className="relative pt-4">
            <AppShowcase
              product={product}
              isOwned={isOwned}
              inBag={inBag}
              ratingSummary={ratingSummary}
              userRating={userRating}
              onRateProduct={onRateProduct}
              onOpenDetails={() => {}}
              onBuyNow={onBuyNow}
              onAddToBag={onAddToBag}
              onOpenBag={onOpenBag}
              onOpenLibrary={onOpenLibrary}
              showSpecsButton={false}
            />
          </div>
        ) : (
          /* Dedicated dark frosted product spotlight for apps awaiting screenshot packs */
          <section className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-10 sm:px-10 sm:pt-20">
            <div
              data-aura-surface=""
              data-aura-tone={auraTone}
              className="maloxie-wt-stage relative overflow-hidden rounded-[24px] border border-white/[0.12] p-5 sm:rounded-[28px] sm:p-10 lg:p-14"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(16,16,19,0.88) 40%, rgba(8,8,10,0.98) 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255,255,255,0.14), 0 36px 95px rgba(0,0,0,0.72)',
              }}
            >
              {/* Opening specular light glint across card rim */}
              <div
                aria-hidden="true"
                className="maloxie-wt-glint pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
              />
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
                <div className="flex flex-col items-center justify-center gap-4 lg:col-span-5">
                  {product.isFlagship ? (
                    <>
                      <div className="h-52 w-52 sm:h-64 sm:w-64 cursor-grab active:cursor-grabbing">
                        <EnamelBadge
                          logo={product.icon}
                          alt="Interactive 3D Maloxie Forge enamel badge"
                          mode="3d"
                          variant="enamel"
                          finish="silver"
                          background="keep"
                          backing="#0f1210"
                          rim={1.9}
                          gloss={0.82}
                          depth={9}
                          tilt={14}
                          yaw={-18}
                          pinBack
                          interactive
                          dragMode="orbit"
                          className="h-full w-full"
                        />
                      </div>
                      <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/45">
                        Drag to inspect 3D badge
                      </span>
                    </>
                  ) : (
                    <div className="relative flex flex-col items-center justify-center py-8">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full blur-3xl opacity-45"
                        style={{
                          background: `radial-gradient(circle, ${theme.primary} 0%, transparent 68%)`,
                        }}
                      />
                      <img
                        src={product.icon}
                        alt={`${product.name} icon`}
                        className="relative h-44 w-44 object-contain drop-shadow-[0_28px_50px_rgba(0,0,0,0.75)] transition-transform duration-500 hover:scale-105 sm:h-56 sm:w-56"
                      />
                      <p className="relative mt-6 rounded-full border border-white/[0.12] bg-white/[0.05] px-3.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase text-white/58">
                        Live screenshot walkthrough coming soon
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-6 lg:col-span-7">
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/55">
                      {product.categoryLabel}
                      {product.isFlagship ? ' · All 5 apps in one' : ' · Included in Forge'}
                      {ratingSummary && ratingSummary.count > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 align-middle text-amber-300">
                          <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                          <span className="tabular-nums">
                            {ratingSummary.average.toFixed(1)} ({ratingSummary.count})
                          </span>
                        </span>
                      )}
                    </p>
                    <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-white sm:text-4xl text-balance">
                      {product.name}
                    </h1>
                    <p className="text-sm leading-relaxed text-white/65 sm:text-base">
                      {product.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 rounded-2xl border border-white/[0.09] bg-white/[0.04] p-4 sm:grid-cols-3 sm:gap-4 sm:p-5">
                    {product.highlights.map((item) => (
                      <div key={item.label} className="space-y-1 min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/48">
                          {item.label}
                        </p>
                        <p className="font-display text-lg font-medium text-white tabular-nums break-words sm:text-xl">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <ul className="space-y-3 border-t border-white/[0.09] pt-6 text-sm">
                    {product.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.07] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                        <span className="leading-snug text-white/70">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-3.5 border-t border-white/[0.09] pt-6">
                    <div className="mr-auto space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="font-sans text-3xl font-semibold tabular-nums text-emerald-400 sm:text-4xl">
                          {formatPrice(product.price)}
                        </span>
                        <span className="font-mono text-base line-through text-rose-400/75 tabular-nums">
                          {formatPrice(product.originalPrice)}
                        </span>
                        <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                          {getDiscountPercent(product.price, product.originalPrice)}% OFF
                        </span>
                      </div>
                      <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-white/50">
                        <span className="text-emerald-300/90 tabular-nums">
                          Save {formatPrice(
                            product.isFlagship
                              ? FORGE_ORIGINAL_SAVINGS
                              : getSavings(product.price, product.originalPrice)
                          )}
                          {product.isFlagship
                            ? ` vs ${formatPrice(STANDALONE_ORIGINAL_TOTAL)} separately`
                            : ''}
                        </span>
                        {' · '}
                        {SALE_EXPIRES_SHORT}
                      </p>
                    </div>

                    {isOwned ? (
                      <SoapBubbleButton
                        type="button"
                        onClick={onOpenLibrary}
                        {...SUBTLE_DARK_BUBBLE}
                        tint="rgba(255, 255, 255, 0.09)"
                        className="group min-h-[48px] gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.08em] uppercase text-white"
                        style={{ padding: '6px 8px 6px 24px', color: '#ffffff' }}
                      >
                        <span>
                          {isViaForge ? 'Included · Open library' : 'Owned · Open library'}
                        </span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10">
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
                          className="group min-h-[48px] gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.08em] uppercase text-white"
                          style={{ padding: '6px 8px 6px 24px', color: '#ffffff' }}
                        >
                          <span>
                            Buy {product.shortName} · {formatPrice(product.price)}
                          </span>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10">
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </SoapBubbleButton>

                        <StarBorder
                          type="button"
                          onClick={() => (inBag ? onOpenBag() : onAddToBag(product.id))}
                          color={product.isFlagship ? 'rgba(255, 255, 255, 0.94)' : theme.primary}
                          speed="5.2s"
                          thickness={1}
                          innerClassName="min-h-[46px] px-5 text-xs font-medium uppercase tracking-[0.06em]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>{inBag ? 'View bag' : 'Add to bag'}</span>
                        </StarBorder>
                      </>
                    )}
                  </div>

                  {isOwned && onRateProduct && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.10] bg-white/[0.04] px-4 py-3">
                      <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-white/60">
                        Rate {product.shortName}
                      </span>
                      <PeekRating
                        value={userRating}
                        onChange={(next) => onRateProduct(product.id, next)}
                        color={product.isFlagship ? '#f8fafc' : theme.primary}
                        size="md"
                        tone="dark"
                        label={`Rate ${product.name}`}
                      />
                    </div>
                  )}
                </div>
              </div>

              {product.isFlagship && (
                <div className="mt-10 border-t border-white/[0.09] pt-8">
                  <p className="mb-4 font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
                    Explore any of the 5 apps included inside Forge
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {STANDALONE_PRODUCTS.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => onSelectProduct(app)}
                        className="group flex flex-col items-center gap-2.5 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-4 text-center transition-all hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08] cursor-pointer"
                      >
                        <img
                          src={app.icon}
                          alt={app.name}
                          className="h-14 w-14 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105"
                        />
                        <div>
                          <p className="font-display text-base font-medium text-white">
                            {app.shortName}
                          </p>
                          <p className="font-mono text-[10px] text-white/48">
                            {app.media && app.media.length > 0 ? 'Walkthrough' : formatPrice(app.price)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Public Firestore ratings & short buyer reviews */}
        <ReviewsPanel
          product={product}
          summary={ratingSummary}
          account={account}
          userReview={userReview}
          onSaveReview={onSaveReview}
          onDeleteReview={onDeleteReview}
          onRequestSignIn={onRequestSignIn}
        />

        {/* Bundle & Monthly Subscription Strip right below walkthrough to convert buyers */}
        <section className="maloxie-wt-bundle mx-auto w-full max-w-7xl px-4 pb-24 pt-4 sm:px-10">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {!product.isFlagship && !ownsForge && (
              <div
                data-aura-surface=""
                data-aura-tone="pearl"
                className="flex flex-col justify-between gap-5 rounded-[24px] border border-white/[0.15] bg-white/[0.06] p-6"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/55">
                      Best one-time value
                    </p>
                    <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                      50% OFF
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-medium text-white">
                      {FORGE_PRODUCT.name}
                    </h3>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-mono text-xs line-through text-rose-400/75">
                        {formatPrice(FORGE_PRODUCT.originalPrice)}
                      </span>
                      <span className="font-sans text-xl font-semibold text-emerald-400">
                        {formatPrice(FORGE_PRODUCT.price)}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-white/58">
                    All 5 apps together one-time—save{' '}
                    <span className="font-medium text-emerald-300 tabular-nums">
                      {formatPrice(FORGE_SAVINGS)}
                    </span>{' '}
                    extra over separate sale prices ({formatPrice(FORGE_ORIGINAL_SAVINGS)} off regular value).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProduct(FORGE_PRODUCT)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-white/[0.16] bg-white/[0.08] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.15] cursor-pointer"
                >
                  <span>View Forge</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {SUBSCRIPTION_PLANS.map((plan) => {
              const active = ownedIds.has(plan.id);
              return (
                <div
                  key={plan.id}
                  data-aura-surface=""
                  data-aura-tone={plan.includesForge ? 'pearl' : 'prismatic'}
                  className={`flex flex-col justify-between gap-5 rounded-[24px] border p-6 ${
                    plan.isFeatured
                      ? 'border-white/[0.20] bg-white/[0.09]'
                      : 'border-white/[0.11] bg-white/[0.04]'
                  } ${product.isFlagship || ownsForge ? 'md:col-span-1' : ''}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/55">
                        {plan.badge}
                      </p>
                      <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                        {getDiscountPercent(plan.price, plan.originalPrice)}% OFF
                      </span>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl font-medium text-white">
                        {plan.name}
                      </h3>
                      <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="font-mono text-xs line-through text-rose-400/75">
                          {formatPrice(plan.originalPrice)}
                        </span>
                        <span className="font-sans text-xl font-semibold text-emerald-400">
                          {formatPrice(plan.price)}
                          <span className="text-xs font-normal text-white/50">
                            {plan.billingSuffix}
                          </span>
                        </span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-white/58">
                      {plan.includesForge
                        ? 'All 5 apps plus Maloxie Forge included.'
                        : 'All 5 standalone apps together, excluding Maloxie Forge.'}
                    </p>
                  </div>
                  <StarBorder
                    type="button"
                    onClick={() => (active ? onOpenLibrary() : onBuyNow(plan.id))}
                    color="rgba(255, 255, 255, 0.94)"
                    speed={plan.isFeatured ? '4.8s' : '5.8s'}
                    thickness={plan.isFeatured ? 1.5 : 1}
                    className="w-full"
                    innerClassName={
                      plan.isFeatured
                        ? 'min-h-[42px] !border-transparent !bg-white px-4 py-2 text-xs font-semibold !text-[#08080a] hover:!bg-white/92'
                        : 'min-h-[42px] px-4 py-2 text-xs font-semibold text-white'
                    }
                  >
                    {active ? 'Active plan' : `Subscribe · ${formatPrice(plan.price)}/mo`}
                  </StarBorder>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
