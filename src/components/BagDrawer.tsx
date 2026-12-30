import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  KeyRound,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_LIGHT_BUBBLE } from './soap-bubble/subtle-preset';
import { PeekRating } from './PeekRating';
import {
  FORGE_ORIGINAL_SAVINGS,
  FORGE_PRODUCT,
  SALE_EXPIRES_LABEL,
  buildGumroadCheckoutUrl,
  formatPrice,
  getDiscountPercent,
  type MaloxieProduct,
} from '../data/content';
import {
  LICENSE_REF_MAX_LENGTH,
  getCatalogItem,
  type CatalogEntry,
  type OrderRecord,
  type UserAccount,
} from '../lib/store';

export type BagStep = 'bag' | 'review' | 'confirmed';

interface BagDrawerProps {
  open: boolean;
  step: BagStep;
  bagIds: string[];
  account: UserAccount | null;
  ownedIds: Set<string>;
  lastOrder: OrderRecord | null;
  userRatings: Record<string, number>;
  isSavingOrder?: boolean;
  onRateProduct: (productId: string, rating: number) => void;
  onClose: () => void;
  onStepChange: (step: BagStep) => void;
  onRemoveItem: (productId: string) => void;
  onSwapToForge: () => void;
  onRequestCheckout: () => void;
  onConfirmOrder: (licenseRef?: string) => void;
  onOpenLibrary: () => void;
  onInspectProduct: (product: MaloxieProduct) => void;
}

export function BagDrawer({
  open,
  step,
  bagIds,
  account,
  ownedIds,
  lastOrder,
  userRatings,
  isSavingOrder = false,
  onRateProduct,
  onClose,
  onStepChange,
  onRemoveItem,
  onSwapToForge,
  onRequestCheckout,
  onConfirmOrder,
  onOpenLibrary,
  onInspectProduct,
}: BagDrawerProps) {
  const [licenseInput, setLicenseInput] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (step === 'confirmed') {
      setLicenseInput('');
    }
  }, [step]);

  if (!open) return null;

  const items = bagIds
    .map((id) => getCatalogItem(id))
    .filter((entry): entry is CatalogEntry => Boolean(entry));

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const originalSubtotal = items.reduce(
    (sum, item) => sum + (item.originalPrice ?? item.price),
    0
  );
  const totalSavings = Math.max(0, originalSubtotal - subtotal);
  const savingsPercent = getDiscountPercent(subtotal, originalSubtotal);
  const hasSubscription = items.some((item) => item.isSubscription);
  const allSubscriptions = items.length > 0 && items.every((item) => item.isSubscription);
  const standaloneCount = items.filter((item) => !item.isFlagship && !item.isSubscription).length;
  const hasForgeInBag = items.some((item) => item.id === 'forge');
  const alreadyOwnsForge = ownedIds.has('forge') || ownedIds.has('sub-all');
  const showForgeUpsell =
    step === 'bag' &&
    standaloneCount >= 2 &&
    !hasForgeInBag &&
    !hasSubscription &&
    !alreadyOwnsForge;
  const forgeDiff = FORGE_PRODUCT.price - subtotal;
  const checkoutItems = items.map((item) => ({
    item,
    checkoutUrl: buildGumroadCheckoutUrl(item.gumroadUrl, account?.email),
  }));
  const singleCheckoutUrl =
    checkoutItems.length === 1 ? checkoutItems[0].checkoutUrl : null;

  const handleCopyLicense = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(true);
      window.setTimeout(() => setCopiedKey(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted browsers.
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside
        data-aura-surface=""
        data-aura-tone={step === 'confirmed' ? 'emerald' : 'prismatic'}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-surface text-ink shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-5 sm:px-8 sm:py-6">
          <div className="space-y-0.5 min-w-0">
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
              {step === 'bag'
                ? 'Your bag'
                : step === 'review'
                  ? 'Confirm order'
                  : 'Receipt saved'}
            </p>
            <h2 className="font-display text-2xl font-medium tracking-tight text-forest sm:text-3xl">
              {step === 'bag'
                ? `Bag${items.length > 0 ? ` (${items.length})` : ''}`
                : step === 'review'
                  ? 'Checkout'
                  : 'Order confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-forest hover:text-forest cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
          {step === 'confirmed' && lastOrder ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-line bg-canvas p-6 space-y-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest text-surface">
                  <Check className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted tabular-nums">
                    Order #{lastOrder.id} · Synced
                  </p>
                  <h3 className="font-display text-2xl font-medium text-forest">
                    Thank you, {account?.name ?? 'friend'}.
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    Your receipt is saved to your account under{' '}
                    <span className="font-medium text-ink">{lastOrder.userEmail}</span> and available across devices.
                  </p>
                </div>

                {lastOrder.licenseRef && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        Saved license key
                      </p>
                      <code className="block truncate font-mono text-xs text-forest">
                        {lastOrder.licenseRef}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyLicense(lastOrder.licenseRef!)}
                      className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-line px-2.5 text-[10px] font-medium text-muted hover:border-forest hover:text-forest cursor-pointer"
                    >
                      {copiedKey ? <Check className="h-3 w-3 text-emerald-700" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-line pt-5">
                <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
                  Items purchased
                </p>
                <div className="divide-y divide-line">
                  {lastOrder.items.map((item) => {
                    const entry = getCatalogItem(item.productId);
                    const ratingColor = entry?.product?.theme.primary ?? '#d97706';
                    return (
                      <div key={item.productId} className="space-y-2.5 py-3.5">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            {entry && (
                              <img
                                src={entry.icon}
                                alt={entry.name}
                                className="h-10 w-10 shrink-0 object-contain"
                              />
                            )}
                            <span className="truncate text-sm font-medium text-forest">
                              {item.name}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-1.5 font-mono text-sm tabular-nums shrink-0">
                            {item.originalPrice && item.originalPrice > item.price && (
                              <span className="text-xs line-through text-rose-600/75">
                                {formatPrice(item.originalPrice)}
                              </span>
                            )}
                            <span className="font-semibold text-emerald-700">
                              {formatPrice(item.price)}
                              {item.billingSuffix ?? ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/80 bg-canvas/80 px-3 py-2">
                          <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-muted">
                            Rate publicly
                          </span>
                          <PeekRating
                            value={userRatings[item.productId] ?? 0}
                            onChange={(next) => onRateProduct(item.productId, next)}
                            color={ratingColor}
                            size="sm"
                            tone="light"
                            label={`Rate ${item.name}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="space-y-1.5 border-t border-line pt-3">
                  {lastOrder.originalTotal && lastOrder.originalTotal > lastOrder.total && (
                    <div className="flex items-center justify-between text-xs font-medium text-emerald-700">
                      <span>Launch sale savings</span>
                      <span className="tabular-nums">
                        −{formatPrice(lastOrder.originalTotal - lastOrder.total)} (
                        {getDiscountPercent(lastOrder.total, lastOrder.originalTotal)}% off)
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted">
                      Total paid
                    </span>
                    <div className="flex items-baseline gap-2">
                      {lastOrder.originalTotal && lastOrder.originalTotal > lastOrder.total && (
                        <span className="font-mono text-sm line-through tabular-nums text-rose-600/75">
                          {formatPrice(lastOrder.originalTotal)}
                        </span>
                      )}
                      <span className="font-display text-2xl font-medium tabular-nums text-emerald-700">
                        {formatPrice(lastOrder.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : step === 'review' ? (
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => onStepChange('bag')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-forest cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to bag</span>
              </button>

              {account && (
                <div className="rounded-2xl border border-line bg-canvas p-5 space-y-1">
                  <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-muted">
                    Synced account
                  </p>
                  <p className="text-sm font-semibold text-forest">{account.name}</p>
                  <p className="text-xs text-muted">{account.email}</p>
                </div>
              )}

              <div className="space-y-3">
                <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
                  Order summary
                </p>
                <div className="divide-y divide-line border-y border-line">
                  {checkoutItems.map(({ item, checkoutUrl }) => (
                    <div key={item.id} className="flex flex-col gap-3 py-3.5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.icon}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 object-contain"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-forest">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted">{item.priceLabel}</p>
                          </div>
                        </div>
                        <div className="flex items-baseline gap-1.5 font-mono text-sm tabular-nums shrink-0">
                          {item.originalPrice && item.originalPrice > item.price && (
                            <span className="text-xs line-through text-rose-600/75">
                              {formatPrice(item.originalPrice)}
                            </span>
                          )}
                          <span className="font-semibold text-emerald-700">
                            {formatPrice(item.price)}
                            {item.billingSuffix}
                          </span>
                        </div>
                      </div>
                      {checkoutItems.length > 1 && checkoutUrl && (
                        <a
                          href={checkoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] w-full items-center justify-between rounded-full border border-forest/20 bg-canvas px-4 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-forest transition-colors hover:border-forest hover:bg-forest hover:text-surface"
                        >
                          <span>
                            Pay {item.shortName} on Gumroad · {formatPrice(item.price)}
                            {item.billingSuffix}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {checkoutItems.length > 1 && !hasForgeInBag && !hasSubscription && (
                <div className="rounded-2xl bg-forest p-5 text-surface space-y-3">
                  <div className="space-y-1">
                    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/65">
                      One checkout
                    </p>
                    <p className="font-display text-lg font-medium text-white leading-snug">
                      Check out all 5 apps once with Maloxie Forge
                    </p>
                    <p className="text-xs leading-relaxed text-white/75">
                      Gumroad processes one product per link—switch to Forge for {formatPrice(FORGE_PRODUCT.price)} (was {formatPrice(FORGE_PRODUCT.originalPrice)}) to get one link and one license key.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSwapToForge}
                    className="inline-flex min-h-[38px] max-w-full items-center gap-2 rounded-full bg-surface px-4 py-1.5 text-xs font-semibold tracking-wide uppercase text-forest transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <span>Switch to Forge · {formatPrice(FORGE_PRODUCT.price)}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="space-y-2 rounded-xl border border-line bg-canvas p-4">
                <label
                  htmlFor="bag-license-ref"
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] uppercase text-muted"
                >
                  <KeyRound className="h-3 w-3" />
                  <span>Optional: Gumroad license key</span>
                </label>
                <input
                  id="bag-license-ref"
                  type="text"
                  maxLength={LICENSE_REF_MAX_LENGTH}
                  value={licenseInput}
                  onChange={(e) => setLicenseInput(e.target.value)}
                  placeholder="Paste key to keep privately in your library"
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-ink placeholder:text-muted/55 focus:border-forest focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-line bg-canvas px-4 py-3 text-xs leading-relaxed text-muted">
                Secure checkout on Gumroad. No card details are entered on this site—after paying, Gumroad emails your live app link and license key.
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 py-16 text-center">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas text-muted">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <p className="font-display text-2xl font-medium text-forest">
                  Your bag is empty
                </p>
                <p className="max-w-xs text-sm leading-relaxed text-muted">
                  Browse the six Maloxie apps freely. Add what you want and sign in only when you are ready to buy.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  document.getElementById('apps')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-2 inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full border border-line bg-canvas px-5 py-2 text-xs font-medium tracking-wide uppercase text-forest transition-colors hover:border-forest cursor-pointer"
              >
                Explore all apps
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="divide-y divide-line">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 py-4 first:pt-0"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (item.product) {
                          onClose();
                          onInspectProduct(item.product);
                        }
                      }}
                      className={`flex items-center gap-3.5 min-w-0 text-left group ${
                        item.product ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <img
                        src={item.icon}
                        alt={item.name}
                        className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_8px_16px_rgba(20,25,22,0.14)] transition-transform duration-200 group-hover:scale-105"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <p
                          className={`truncate font-display text-xl font-medium text-forest ${
                            item.product ? 'group-hover:underline underline-offset-4' : ''
                          }`}
                        >
                          {item.name}
                        </p>
                        <p className="text-xs text-muted">{item.subtitle}</p>
                      </div>
                    </button>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex flex-col items-end">
                        {item.originalPrice && item.originalPrice > item.price && (
                          <span className="font-mono text-[11px] line-through tabular-nums text-rose-600/75">
                            {formatPrice(item.originalPrice)}
                            {item.billingSuffix}
                          </span>
                        )}
                        <span className="font-mono text-sm font-semibold tabular-nums text-emerald-700">
                          {formatPrice(item.price)}
                          {item.billingSuffix}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {showForgeUpsell && (
                <div className="rounded-2xl bg-forest p-5 text-surface space-y-3">
                  <div className="space-y-1">
                    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/65">
                      Bundle upgrade
                    </p>
                    <p className="font-display text-xl font-medium text-white leading-snug">
                      Get all 5 apps inside Maloxie Forge
                    </p>
                    <p className="text-xs leading-relaxed text-white/75">
                      {forgeDiff > 0
                        ? `For just ${formatPrice(forgeDiff)} more than your current bag, unlock all 5 apps (${formatPrice(FORGE_ORIGINAL_SAVINGS)} off regular value).`
                        : `Swap your bag for Maloxie Forge at ${formatPrice(FORGE_PRODUCT.price)} (was ${formatPrice(FORGE_PRODUCT.originalPrice)}) and save ${formatPrice(Math.abs(forgeDiff))} extra.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSwapToForge}
                    className="inline-flex min-h-[38px] max-w-full items-center gap-2 rounded-full bg-surface px-4 py-1.5 text-xs font-semibold tracking-wide uppercase text-forest transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <span>Switch to Forge · {formatPrice(FORGE_PRODUCT.price)}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {(step === 'confirmed' || items.length > 0) && (
          <div className="border-t border-line bg-canvas/70 px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-6 space-y-4">
            {step === 'confirmed' ? (
              <SoapBubbleButton
                type="button"
                onClick={onOpenLibrary}
                {...SUBTLE_LIGHT_BUBBLE}
                tint="rgba(20, 25, 22, 0.06)"
                className="group min-h-[48px] w-full justify-between gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.08em] uppercase text-forest"
                style={{ padding: '6px 8px 6px 22px', color: '#141916' }}
              >
                <span>Open my library</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest/25 bg-white/50">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </SoapBubbleButton>
            ) : (
              <>
                <div className="space-y-1.5">
                  {totalSavings > 0 && (
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs font-medium text-emerald-700">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                            {savingsPercent}% OFF
                          </span>
                          <span>You save</span>
                        </span>
                        <span className="font-mono font-semibold tabular-nums">
                          −{formatPrice(totalSavings)}
                          {allSubscriptions ? '/mo' : ''}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] tracking-[0.06em] uppercase text-muted">
                        Launch sale · {SALE_EXPIRES_LABEL}
                      </p>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium tracking-wider uppercase text-muted">
                      {allSubscriptions
                        ? 'Monthly total'
                        : hasSubscription
                          ? 'Due today'
                          : 'Total'}
                    </span>
                    <div className="flex items-baseline gap-2">
                      {totalSavings > 0 && (
                        <span className="font-mono text-sm line-through tabular-nums text-rose-600/75">
                          {formatPrice(originalSubtotal)}
                          {allSubscriptions ? '/mo' : ''}
                        </span>
                      )}
                      <span className="font-display text-3xl font-medium tabular-nums text-emerald-700">
                        {formatPrice(subtotal)}
                        {allSubscriptions ? (
                          <span className="ml-1 font-mono text-xs text-muted">/mo</span>
                        ) : null}
                      </span>
                    </div>
                  </div>
                </div>

                {step === 'bag' ? (
                  <div className="space-y-2.5">
                    <SoapBubbleButton
                      type="button"
                      onClick={onRequestCheckout}
                      {...SUBTLE_LIGHT_BUBBLE}
                      tint="rgba(20, 25, 22, 0.06)"
                      className="group min-h-[48px] w-full justify-between gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.08em] uppercase text-forest"
                      style={{ padding: '6px 8px 6px 22px', color: '#141916' }}
                    >
                      <span>{account ? 'Proceed to checkout' : 'Sign in to checkout'}</span>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest/25 bg-white/50">
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </SoapBubbleButton>
                    {!account && (
                      <p className="text-center text-[11px] text-muted">
                        Sign in with Google only when you are ready to save your order.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {singleCheckoutUrl ? (
                      <a
                        href={singleCheckoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex min-h-[48px] w-full items-center justify-between gap-3 whitespace-nowrap rounded-full bg-forest px-5 py-2 text-[11px] font-semibold tracking-[0.06em] uppercase text-surface transition-colors hover:bg-forest/90 sm:text-xs sm:tracking-[0.08em]"
                      >
                        <span className="truncate">
                          Pay on Gumroad · {formatPrice(subtotal)}
                          {allSubscriptions ? '/mo' : ''}
                        </span>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </a>
                    ) : (
                      <p className="text-center text-xs font-medium text-forest">
                        Use each Gumroad checkout button above to complete your purchase.
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={isSavingOrder}
                      onClick={() => onConfirmOrder(licenseInput.trim() || undefined)}
                      className="block w-full py-1 text-center text-[11px] font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-forest hover:decoration-forest disabled:opacity-50 cursor-pointer"
                    >
                      {isSavingOrder
                        ? 'Saving receipt to your account...'
                        : 'Already paid on Gumroad? Save receipt to my library'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
