import { useEffect } from 'react';
import { ArrowUpRight, Check, LogOut, X } from 'lucide-react';
import { MALOXIE_PRODUCTS, formatPrice, type MaloxieProduct } from '../data/content';
import { hasAccessToProduct, type OrderRecord, type UserAccount } from '../lib/store';
import { PeekRating } from './PeekRating';

interface LibraryDrawerProps {
  open: boolean;
  account: UserAccount | null;
  orders: OrderRecord[];
  ownedIds: Set<string>;
  userRatings: Record<string, number>;
  onRateProduct: (productId: string, rating: number) => void;
  onClose: () => void;
  onSignOut: () => void;
  onInspectProduct: (product: MaloxieProduct) => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function LibraryDrawer({
  open,
  account,
  orders,
  ownedIds,
  userRatings,
  onRateProduct,
  onClose,
  onSignOut,
  onInspectProduct,
}: LibraryDrawerProps) {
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

  if (!open || !account) return null;

  const userOrders = orders.filter(
    (order) => order.userEmail.trim().toLowerCase() === account.email.trim().toLowerCase()
  );
  const ownedProducts = MALOXIE_PRODUCTS.filter((p) => hasAccessToProduct(p.id, ownedIds));
  const hasSubAll = ownedIds.has('sub-all');
  const hasSubApps = ownedIds.has('sub-apps');
  const ownsForge = ownedIds.has('forge') || hasSubAll;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your Maloxie library"
    >
      <div
        className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-line bg-surface text-ink shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-8 sm:py-6">
          <div className="space-y-1 min-w-0">
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
              My library
            </p>
            <h2 className="truncate font-display text-2xl font-medium tracking-tight text-forest sm:text-3xl">
              {account.name}
            </h2>
            <p className="truncate text-xs text-muted">{account.email}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close library"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-forest hover:text-forest cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6 space-y-8">
          {/* Owned Apps */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-muted">
                Owned apps ({ownedProducts.length})
              </h3>
              {hasSubAll ? (
                <span className="text-xs font-medium text-forest">
                  All-Access Monthly active
                </span>
              ) : hasSubApps ? (
                <span className="text-xs font-medium text-forest">
                  All 5 Apps Monthly active
                </span>
              ) : ownsForge ? (
                <span className="text-xs font-medium text-forest">
                  Full Forge suite unlocked
                </span>
              ) : null}
            </div>

            {ownedProducts.length === 0 ? (
              <div className="rounded-2xl border border-line bg-canvas p-6 space-y-3 text-center">
                <p className="font-display text-2xl font-medium text-forest">
                  No purchases yet
                </p>
                <p className="text-sm leading-relaxed text-muted">
                  Apps you purchase will appear right here with instant details and receipts.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    document.getElementById('apps')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full border border-line bg-surface px-5 py-2 text-xs font-medium uppercase tracking-wide text-forest transition-colors hover:border-forest cursor-pointer"
                >
                  Browse apps
                </button>
              </div>
            ) : (
              <div className="divide-y divide-line border-y border-line">
                {ownedProducts.map((product) => {
                  const directOwned = ownedIds.has(product.id);
                  const viaForge =
                    !product.isFlagship && ownedIds.has('forge') && !directOwned;
                  const viaSubAll = hasSubAll && !directOwned && !viaForge;
                  const viaSubApps =
                    !product.isFlagship && hasSubApps && !directOwned && !viaForge && !viaSubAll;
                  const statusLabel = viaSubAll
                    ? 'Included with All-Access ($20/mo)'
                    : viaSubApps
                      ? 'Included with 5 Apps Monthly ($13/mo)'
                      : viaForge
                        ? 'Included with Forge'
                        : 'Owned';
                  return (
                    <div key={product.id} className="py-3.5 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspectProduct(product);
                        }}
                        className="group flex w-full items-center justify-between gap-4 text-left transition-colors hover:bg-canvas/70 rounded-xl cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={product.icon}
                            alt={product.name}
                            className="h-11 w-11 shrink-0 object-contain"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-xl font-medium text-forest">
                              {product.name}
                            </p>
                            <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                              <Check className="h-3 w-3 text-forest" />
                              <span>{statusLabel}</span>
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest" />
                      </button>

                      <div className="flex flex-wrap items-center justify-between gap-2 sm:pl-[58px]">
                        <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-muted">
                          Your rating
                        </span>
                        <PeekRating
                          value={userRatings[product.id] ?? 0}
                          onChange={(next) => onRateProduct(product.id, next)}
                          color={product.isFlagship ? '#141916' : product.theme.primary}
                          size="sm"
                          tone="light"
                          label={`Rate ${product.name}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order History */}
          {userOrders.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-muted">
                Order history
              </h3>
              <div className="space-y-3">
                {userOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-line bg-canvas p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-medium tabular-nums text-forest">
                        #{order.id}
                      </span>
                      <span className="text-xs text-muted tabular-nums">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-ink/85">
                      {order.items.map((item) => item.name).join(', ')}
                    </p>
                    <div className="flex items-center justify-between border-t border-line pt-2.5">
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Check className="h-3.5 w-3.5 text-forest" />
                        <span>{order.status}</span>
                      </span>
                      <div className="flex items-baseline gap-1.5 font-mono text-sm tabular-nums">
                        {order.originalTotal && order.originalTotal > order.total && (
                          <span className="text-xs line-through text-rose-600/75">
                            {formatPrice(order.originalTotal)}
                          </span>
                        )}
                        <span className="font-semibold text-emerald-700">
                          {formatPrice(order.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-canvas/70 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-5">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap text-xs font-medium text-muted transition-colors hover:text-forest cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full border border-line bg-surface px-5 py-2 text-xs font-medium text-forest transition-colors hover:border-forest cursor-pointer"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}
