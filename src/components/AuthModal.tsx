import { useEffect, useState } from 'react';
import { ArrowRight, Lock, Loader2, ShieldCheck, X } from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_LIGHT_BUBBLE } from './soap-bubble/subtle-preset';
import { mapAuthErrorMessage, signInWithGoogle } from '../lib/firebase';
import type { UserAccount } from '../lib/store';

interface AuthModalProps {
  open: boolean;
  reason: 'checkout' | 'library' | 'review';
  pendingSummary?: string;
  onClose: () => void;
  onAuthenticated: (account: UserAccount) => void;
}

export function AuthModal({
  open,
  reason,
  pendingSummary,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMessage(null);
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

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const user = await signInWithGoogle();
      onAuthenticated({
        uid: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'Maloxie Buyer',
        email: (user.email || '').toLowerCase(),
        photoURL: user.photoURL || undefined,
        createdAt: user.metadata.creationTime || new Date().toISOString(),
      });
    } catch (error) {
      setErrorMessage(mapAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const isCheckout = reason === 'checkout';
  const isReview = reason === 'review';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={
        isCheckout
          ? 'Sign in to complete purchase'
          : isReview
            ? 'Sign in to post a review'
            : 'Sign in to Maloxie'
      }
    >
      <div
        className="absolute inset-0 bg-obsidian/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        data-lenis-prevent
        className="relative z-10 max-h-[90svh] w-full max-w-md overflow-y-auto rounded-3xl border border-line bg-surface p-5 text-ink shadow-[0_32px_90px_rgba(7,9,8,0.35)] sm:p-9"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
          <div className="space-y-1.5 min-w-0">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
              <Lock className="h-3 w-3 shrink-0" />
              <span>
                {isCheckout
                  ? 'Checkout sign in'
                  : isReview
                    ? 'Verified review'
                    : 'Maloxie account'}
              </span>
            </p>
            <h2 className="font-display text-2xl font-medium tracking-tight text-forest text-balance leading-[1.1] sm:text-3xl">
              {isCheckout
                ? 'Sign in to buy'
                : isReview
                  ? 'Sign in to review'
                  : 'Access your library'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-forest hover:text-forest cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 pt-5">
          <p className="text-sm leading-relaxed text-muted">
            {isCheckout
              ? 'Sign in with Google so your receipts, Gumroad license keys, and ratings stay synced across every device.'
              : isReview
                ? 'Sign in with Google to leave a public rating and short review. Your email is never shown publicly.'
                : 'Sign in with Google to open your purchased apps, saved license keys, and receipts from any device.'}
          </p>

          {isCheckout && pendingSummary && (
            <div className="rounded-xl border border-line bg-canvas px-4 py-3 text-xs text-ink/85">
              <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-muted">
                Ready for checkout
              </span>
              <p className="mt-0.5 font-medium text-forest">{pendingSummary}</p>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800"
            >
              {errorMessage}
            </div>
          )}

          <div className="space-y-3.5 pt-1">
            <SoapBubbleButton
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              {...SUBTLE_LIGHT_BUBBLE}
              tint="rgba(20, 25, 22, 0.06)"
              className="group min-h-[50px] w-full justify-between gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.06em] uppercase text-forest disabled:opacity-65"
              style={{ padding: '6px 8px 6px 18px', color: '#141916' }}
            >
              <span className="inline-flex items-center gap-2.5">
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-forest" />
                ) : (
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14A11.997 11.997 0 0 0 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24a7.175 7.175 0 0 1 0-4.48V6.62H1.29a12.01 12.01 0 0 0 0 10.76l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.997 11.997 0 0 0 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                )}
                <span>{submitting ? 'Signing in...' : 'Continue with Google'}</span>
              </span>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest/25 bg-white/50">
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </SoapBubbleButton>

            <div className="flex items-start gap-2 rounded-xl bg-canvas px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>
                Your email and receipts are private to your account. Public reviews only show your first name and rating.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
