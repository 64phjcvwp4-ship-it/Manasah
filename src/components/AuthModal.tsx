import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Lock, X } from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_LIGHT_BUBBLE } from './soap-bubble/subtle-preset';
import type { UserAccount } from '../lib/store';

interface AuthModalProps {
  open: boolean;
  reason: 'checkout' | 'library';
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
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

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

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onAuthenticated({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    });
    setName('');
    setEmail('');
  };

  const isCheckout = reason === 'checkout';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isCheckout ? 'Sign in to complete purchase' : 'Sign in to Maloxie'}
    >
      <div
        className="absolute inset-0 bg-obsidian/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[90svh] w-full max-w-md overflow-y-auto rounded-3xl border border-line bg-surface p-5 text-ink shadow-[0_32px_90px_rgba(7,9,8,0.35)] sm:p-9">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
          <div className="space-y-1.5 min-w-0">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
              <Lock className="h-3 w-3 shrink-0" />
              <span>{isCheckout ? 'Checkout sign in' : 'Maloxie account'}</span>
            </p>
            <h2 className="font-display text-2xl font-medium tracking-tight text-forest text-balance leading-[1.1] sm:text-3xl">
              {isCheckout ? 'Sign in to buy' : 'Access your library'}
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
              ? 'You can browse every Maloxie app freely. Sign in here so your purchase and receipt stay linked to your account.'
              : 'Enter your name and email to open your purchased apps and order history.'}
          </p>

          {isCheckout && pendingSummary && (
            <div className="rounded-xl border border-line bg-canvas px-4 py-3 text-xs text-ink/85">
              <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-muted">
                Ready for checkout
              </span>
              <p className="mt-0.5 font-medium text-forest">{pendingSummary}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="auth-name"
                className="block text-xs font-medium tracking-wide uppercase text-muted"
              >
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                autoFocus
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Jordan Ellis"
                aria-invalid={Boolean(errors.name)}
                className={`w-full rounded-xl border bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted/55 transition-colors focus:border-forest focus:outline-none ${
                  errors.name ? 'border-red-600' : 'border-line'
                }`}
              />
              {errors.name && (
                <p className="text-xs text-red-700" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium tracking-wide uppercase text-muted"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="jordan@example.com"
                aria-invalid={Boolean(errors.email)}
                className={`w-full rounded-xl border bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted/55 transition-colors focus:border-forest focus:outline-none ${
                  errors.email ? 'border-red-600' : 'border-line'
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-700" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="pt-2 space-y-3">
              <SoapBubbleButton
                type="submit"
                {...SUBTLE_LIGHT_BUBBLE}
                tint="rgba(20, 25, 22, 0.06)"
                className="group min-h-[46px] w-full justify-between gap-3 whitespace-nowrap text-xs font-semibold tracking-[0.08em] uppercase text-forest"
                style={{ padding: '6px 8px 6px 22px', color: '#141916' }}
              >
                <span>{isCheckout ? 'Continue to checkout' : 'Sign in'}</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest/25 bg-white/50">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </SoapBubbleButton>

              <p className="text-center text-[11px] leading-relaxed text-muted">
                Saved locally in this browser for preview.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
