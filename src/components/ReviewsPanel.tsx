import { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { PeekRating } from './PeekRating';
import {
  REVIEW_MAX_COMMENT_LENGTH,
  type ProductRatingSummary,
  type PublicReview,
  type UserAccount,
} from '../lib/store';
import type { MaloxieProduct } from '../data/content';

interface ReviewsPanelProps {
  product: MaloxieProduct;
  summary?: ProductRatingSummary;
  account: UserAccount | null;
  userReview?: PublicReview;
  onSaveReview: (productId: string, rating: number, comment: string) => Promise<void>;
  onDeleteReview: (productId: string) => Promise<void>;
  onRequestSignIn: () => void;
}

function formatReviewDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function ReviewsPanel({
  product,
  summary,
  account,
  userReview,
  onSaveReview,
  onDeleteReview,
  onRequestSignIn,
}: ReviewsPanelProps) {
  const [rating, setRating] = useState(userReview?.rating ?? 0);
  const [comment, setComment] = useState(userReview?.comment ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setRating(userReview?.rating ?? 0);
    setComment(userReview?.comment ?? '');
  }, [product.id, userReview?.rating, userReview?.comment]);

  const reviews = summary?.reviews ?? [];
  const starColor = product.isFlagship ? '#f8fafc' : product.theme.primary;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating < 1 || saving) return;
    setSaving(true);
    try {
      await onSaveReview(product.id, rating, comment);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (saving || !userReview) return;
    setSaving(true);
    try {
      await onDeleteReview(product.id);
      setRating(0);
      setComment('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label={`Reviews for ${product.name}`}
      className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-10"
    >
      <div
        data-aura-surface=""
        data-aura-tone={product.isFlagship ? 'pearl' : undefined}
        className="rounded-[26px] border border-white/[0.11] p-5 sm:p-8 lg:p-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(14,14,17,0.88) 42%, rgba(8,8,10,0.98) 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.09)',
        }}
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Summary & Composer */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/50">
                Community reviews
              </p>
              {summary && summary.count > 0 ? (
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-display text-4xl font-medium tabular-nums text-white sm:text-5xl">
                    {summary.average.toFixed(1)}
                  </span>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-0.5" aria-label={`${summary.average} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className="h-4 w-4"
                          style={{
                            color: n <= Math.round(summary.average) ? starColor : 'rgba(255,255,255,0.2)',
                            fill: n <= Math.round(summary.average) ? starColor : 'transparent',
                          }}
                        />
                      ))}
                    </div>
                    <p className="font-mono text-[11px] tabular-nums text-white/52">
                      {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <h3 className="font-display text-2xl font-medium text-white">
                    No reviews yet
                  </h3>
                  <p className="text-xs leading-relaxed text-white/55">
                    Be the first to share a rating or quick note about {product.shortName}.
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-white/[0.09] pt-5">
              {account ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/55">
                      {userReview ? 'Update your review' : 'Leave a rating & short review'}
                    </p>
                    <PeekRating
                      value={rating}
                      onChange={setRating}
                      color={starColor}
                      size="md"
                      tone="dark"
                      label={`Rate ${product.name}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <textarea
                      rows={3}
                      maxLength={REVIEW_MAX_COMMENT_LENGTH}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={`What stands out most about ${product.shortName}? (optional)`}
                      className="w-full resize-none rounded-2xl border border-white/[0.12] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-white/35 focus:outline-none"
                    />
                    <div className="flex items-center justify-between text-[11px] text-white/42">
                      <span>Shown publicly with your first name only</span>
                      <span className="font-mono tabular-nums">
                        {comment.length}/{REVIEW_MAX_COMMENT_LENGTH}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={rating < 1 || saving}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-white px-5 text-xs font-semibold tracking-[0.04em] text-[#08080a] transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                    >
                      {saving ? 'Saving...' : userReview ? 'Update review' : 'Post review'}
                    </button>
                    {userReview && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleDelete()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/[0.12] px-4 text-xs font-medium text-white/65 transition-colors hover:border-rose-400/50 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-white/58">
                    Sign in with Google to rate {product.shortName} and post a short review. Your email stays private.
                  </p>
                  <button
                    type="button"
                    onClick={onRequestSignIn}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-white/[0.18] bg-white/[0.06] px-5 text-xs font-medium text-white transition-colors hover:bg-white/[0.12] cursor-pointer"
                  >
                    Sign in to review
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Public Review List */}
          <div className="lg:col-span-7 lg:border-l lg:border-white/[0.09] lg:pl-10">
            {reviews.length === 0 ? (
              <div className="flex h-full min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.10] bg-white/[0.02] p-8 text-center">
                <p className="font-sans text-sm font-medium text-white/75">
                  Freshly launched on Maloxie
                </p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-white/48">
                  Ratings and short notes submitted by signed-in users appear right here in real time.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {reviews.slice(0, 8).map((rev) => (
                  <article
                    key={rev.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className="h-3.5 w-3.5"
                              style={{
                                color: n <= rev.rating ? starColor : 'rgba(255,255,255,0.18)',
                                fill: n <= rev.rating ? starColor : 'transparent',
                              }}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[10px] tabular-nums text-white/40">
                          {formatReviewDate(rev.updatedAt)}
                        </span>
                      </div>
                      {rev.comment ? (
                        <p className="text-[13px] leading-relaxed text-white/78">
                          “{rev.comment}”
                        </p>
                      ) : (
                        <p className="text-xs italic text-white/40">
                          Rated {rev.rating}/5 stars
                        </p>
                      )}
                    </div>
                    <p className="font-sans text-xs font-medium text-white/55">
                      — {rev.authorName}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
