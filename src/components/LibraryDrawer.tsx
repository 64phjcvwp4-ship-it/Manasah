import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Cloud,
  Copy,
  KeyRound,
  LogOut,
  MessageSquare,
  Trash2,
  X,
} from 'lucide-react';
import { MALOXIE_PRODUCTS, formatPrice, type MaloxieProduct } from '../data/content';
import {
  LICENSE_REF_MAX_LENGTH,
  REVIEW_MAX_COMMENT_LENGTH,
  hasAccessToProduct,
  type OrderRecord,
  type PublicReview,
  type UserAccount,
} from '../lib/store';
import { PeekRating } from './PeekRating';

interface LibraryDrawerProps {
  open: boolean;
  account: UserAccount | null;
  orders: OrderRecord[];
  ownedIds: Set<string>;
  userReviews: Record<string, PublicReview>;
  syncError?: string | null;
  onSaveReview: (productId: string, rating: number, comment: string) => Promise<void>;
  onDeleteReview: (productId: string) => Promise<void>;
  onSaveLicenseRef: (orderId: string, licenseRef: string) => Promise<void>;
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
  userReviews,
  syncError,
  onSaveReview,
  onDeleteReview,
  onSaveLicenseRef,
  onClose,
  onSignOut,
  onInspectProduct,
}: LibraryDrawerProps) {
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
  const [draftRating, setDraftRating] = useState<number>(0);
  const [draftComment, setDraftComment] = useState<string>('');
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);

  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [draftLicense, setDraftLicense] = useState<string>('');
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
    (order) =>
      order.userId === account.uid ||
      order.userEmail.trim().toLowerCase() === account.email.trim().toLowerCase()
  );
  const ownedProducts = MALOXIE_PRODUCTS.filter((p) => hasAccessToProduct(p.id, ownedIds));
  const hasSubAll = ownedIds.has('sub-all');
  const hasSubApps = ownedIds.has('sub-apps');
  const ownsForge = ownedIds.has('forge') || hasSubAll;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts.
    }
  };

  const openReviewComposer = (productId: string) => {
    if (expandedReviewId === productId) {
      setExpandedReviewId(null);
      return;
    }
    const existing = userReviews[productId];
    setDraftRating(existing?.rating ?? 0);
    setDraftComment(existing?.comment ?? '');
    setExpandedReviewId(productId);
  };

  const submitReview = async (productId: string) => {
    if (draftRating < 1 || savingReviewId) return;
    setSavingReviewId(productId);
    try {
      await onSaveReview(productId, draftRating, draftComment);
      setExpandedReviewId(null);
    } finally {
      setSavingReviewId(null);
    }
  };

  const removeReview = async (productId: string) => {
    if (savingReviewId) return;
    setSavingReviewId(productId);
    try {
      await onDeleteReview(productId);
      setExpandedReviewId(null);
    } finally {
      setSavingReviewId(null);
    }
  };

  const startLicenseEdit = (order: OrderRecord) => {
    setEditingOrderId(order.id);
    setDraftLicense(order.licenseRef ?? '');
  };

  const commitLicenseEdit = async (orderId: string) => {
    if (savingOrderId) return;
    setSavingOrderId(orderId);
    try {
      await onSaveLicenseRef(orderId, draftLicense);
      setEditingOrderId(null);
    } finally {
      setSavingOrderId(null);
    }
  };

  const initials = account.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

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
          <div className="flex items-center gap-3.5 min-w-0">
            {account.photoURL ? (
              <img
                src={account.photoURL}
                alt={account.name}
                referrerPolicy="no-referrer"
                className="h-11 w-11 shrink-0 rounded-full border border-line object-cover"
              />
            ) : (
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest font-display text-sm font-medium text-surface">
                {initials || 'M'}
              </span>
            )}
            <div className="space-y-0.5 min-w-0">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase text-muted">
                <Cloud className="h-3 w-3 text-emerald-700" />
                <span>Synced library</span>
              </p>
              <h2 className="truncate font-display text-xl font-medium tracking-tight text-forest sm:text-2xl">
                {account.name}
              </h2>
              <p className="truncate text-xs text-muted">{account.email}</p>
            </div>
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

        <div data-lenis-prevent className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6 space-y-8">
          {syncError && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900"
            >
              {syncError}
            </div>
          )}

          {/* Owned Apps */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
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
                  No receipts saved yet
                </p>
                <p className="text-sm leading-relaxed text-muted">
                  Apps you purchase and confirm in your bag appear here across every device you sign in to.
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
                  const existingReview = userReviews[product.id];
                  const isComposerOpen = expandedReviewId === product.id;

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
                        <PeekRating
                          value={existingReview?.rating ?? 0}
                          onChange={(next) => {
                            void onSaveReview(product.id, next, existingReview?.comment ?? '');
                          }}
                          color={product.isFlagship ? '#141916' : product.theme.primary}
                          size="sm"
                          tone="light"
                          label={`Rate ${product.name}`}
                        />

                        <button
                          type="button"
                          onClick={() => openReviewComposer(product.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-forest cursor-pointer"
                        >
                          <MessageSquare className="h-3 w-3" />
                          <span>
                            {existingReview?.comment ? 'Edit review' : 'Add review'}
                          </span>
                        </button>
                      </div>

                      {isComposerOpen && (
                        <div className="space-y-3 rounded-xl border border-line bg-canvas p-3.5 sm:ml-[58px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                              Public review (first name only)
                            </span>
                            <PeekRating
                              value={draftRating}
                              onChange={setDraftRating}
                              color={product.isFlagship ? '#141916' : product.theme.primary}
                              size="sm"
                              tone="light"
                              showCaption={false}
                              label={`Choose stars for ${product.name}`}
                            />
                          </div>
                          <textarea
                            rows={3}
                            maxLength={REVIEW_MAX_COMMENT_LENGTH}
                            value={draftComment}
                            onChange={(e) => setDraftComment(e.target.value)}
                            placeholder={`Share a short note about ${product.shortName}...`}
                            className="w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] tabular-nums text-muted">
                              {draftComment.length}/{REVIEW_MAX_COMMENT_LENGTH}
                            </span>
                            <div className="flex items-center gap-2">
                              {existingReview && (
                                <button
                                  type="button"
                                  disabled={savingReviewId === product.id}
                                  onClick={() => void removeReview(product.id)}
                                  className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Delete</span>
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={draftRating < 1 || savingReviewId === product.id}
                                onClick={() => void submitReview(product.id)}
                                className="inline-flex h-8 items-center rounded-full bg-forest px-3.5 text-[11px] font-semibold text-surface transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer"
                              >
                                {savingReviewId === product.id ? 'Saving...' : 'Save'}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order History & License Key Vault */}
          {userOrders.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-muted">
                Receipts & license keys
              </h3>
              <div className="space-y-3">
                {userOrders.map((order) => {
                  const isEditingLicense = editingOrderId === order.id;
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-line bg-canvas p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => void handleCopy(`id-${order.id}`, order.id)}
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tabular-nums text-forest hover:underline underline-offset-4 cursor-pointer"
                        >
                          <span>#{order.id}</span>
                          {copiedId === `id-${order.id}` ? (
                            <Check className="h-3 w-3 text-emerald-700" />
                          ) : (
                            <Copy className="h-3 w-3 text-muted" />
                          )}
                        </button>
                        <span className="text-xs text-muted tabular-nums">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      <p className="text-sm text-ink/85">
                        {order.items.map((item) => item.name).join(', ')}
                      </p>

                      {/* Private Gumroad license key vault */}
                      <div className="rounded-xl border border-line/80 bg-surface p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.08em] uppercase text-muted">
                            <KeyRound className="h-3 w-3" />
                            <span>Gumroad license key (private)</span>
                          </span>
                          {!isEditingLicense && (
                            <button
                              type="button"
                              onClick={() => startLicenseEdit(order)}
                              className="text-[11px] font-medium text-forest hover:underline underline-offset-4 cursor-pointer"
                            >
                              {order.licenseRef ? 'Edit' : 'Add key'}
                            </button>
                          )}
                        </div>

                        {isEditingLicense ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              maxLength={LICENSE_REF_MAX_LENGTH}
                              value={draftLicense}
                              onChange={(e) => setDraftLicense(e.target.value)}
                              placeholder="Paste key from Gumroad email"
                              className="min-w-0 flex-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-[11px] text-ink focus:border-forest focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={savingOrderId === order.id}
                              onClick={() => void commitLicenseEdit(order.id)}
                              className="inline-flex h-8 shrink-0 items-center rounded-full bg-forest px-3 text-[11px] font-semibold text-surface hover:opacity-90 disabled:opacity-50 cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        ) : order.licenseRef ? (
                          <div className="flex items-center justify-between gap-2">
                            <code className="truncate font-mono text-[11px] text-forest">
                              {order.licenseRef}
                            </code>
                            <button
                              type="button"
                              onClick={() => void handleCopy(`key-${order.id}`, order.licenseRef!)}
                              aria-label="Copy license key"
                              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-line px-2.5 text-[10px] font-medium text-muted transition-colors hover:border-forest hover:text-forest cursor-pointer"
                            >
                              {copiedId === `key-${order.id}` ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-700" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <p className="text-[11px] text-muted">
                            Store your license key from Gumroad here so it is always easy to find.
                          </p>
                        )}
                      </div>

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
                  );
                })}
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
