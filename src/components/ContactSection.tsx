import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_LIGHT_BUBBLE } from './soap-bubble/subtle-preset';
import { MALOXIE_PRODUCTS, SUPPORT_EMAIL } from '../data/content';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface ContactSectionProps {
  selectedProductId: string;
  onChangeProductId: (id: string) => void;
}

export function ContactSection({
  selectedProductId,
  onChangeProductId,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    productName: string;
  } | null>(null);

  const selectedProduct =
    MALOXIE_PRODUCTS.find((p) => p.id === selectedProductId) ?? MALOXIE_PRODUCTS[0];
  const { theme } = selectedProduct;

  useEffect(() => {
    if (submittedInfo) {
      setSubmittedInfo(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductId]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) {
      next.name = 'Please enter your name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!emailPattern.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmittedInfo({
      name: name.trim(),
      productName: selectedProduct.name,
    });
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section
      id="contact"
      className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-28"
    >
      <div className="grid grid-cols-1 gap-12 border-t border-line pt-16 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5 space-y-5">
          <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted">
            Concierge & support
          </p>
          <h2 className="font-display text-4xl font-medium tracking-tight text-forest sm:text-5xl text-balance leading-[1.08]">
            Questions before you buy
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-muted">
            Not sure whether a single app or the complete Maloxie Forge suite fits best? Send a note and we will point you to the right setup.
          </p>
          <div className="pt-4 space-y-2 text-sm text-muted">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-block font-medium text-forest underline underline-offset-4 decoration-forest/30 transition-colors hover:decoration-forest"
            >
              {SUPPORT_EMAIL}
            </a>
            <p>Direct replies for licensing, bundles, and app questions.</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submittedInfo ? (
            <div
              className="rounded-3xl border p-8 sm:p-10 space-y-4"
              style={{ backgroundColor: theme.softBg, borderColor: theme.border }}
            >
              <div
                className="inline-flex h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
              >
                <Check className="h-5 w-5" />
              </div>
              <h3 className="font-display text-3xl font-medium text-ink">
                Message received, {submittedInfo.name}.
              </h3>
              <p className="max-w-md text-[15px] leading-relaxed text-muted">
                We noted your question about{' '}
                <span className="font-medium text-ink">{submittedInfo.productName}</span>{' '}
                and will follow up shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedInfo(null)}
                className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full border bg-surface px-5 py-2 text-xs font-medium text-ink transition-colors hover:border-forest cursor-pointer"
                style={{ borderColor: theme.border }}
              >
                Send another question
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border bg-surface p-6 shadow-[0_18px_50px_rgba(20,25,22,0.05)] sm:p-10 space-y-6"
              style={{ borderColor: theme.border }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="contact-product" className="block text-xs font-medium tracking-wide uppercase text-muted">
                    Product
                  </label>
                  <span
                    className="text-xs font-medium"
                    style={{ color: theme.primary }}
                  >
                    {selectedProduct.categoryLabel}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={selectedProduct.icon}
                    alt={selectedProduct.name}
                    className="h-10 w-10 shrink-0 object-contain"
                  />
                  <select
                    id="contact-product"
                    name="product"
                    value={selectedProductId}
                    onChange={(event) => onChangeProductId(event.target.value)}
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink transition-colors focus:border-forest focus:outline-none"
                  >
                    {MALOXIE_PRODUCTS.map((product) => (
                      <option key={product.id} value={product.id} className="bg-white text-ink">
                        {product.name}
                        {product.isFlagship ? ' (All 5 in one)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="block text-xs font-medium tracking-wide uppercase text-muted">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Alex Mercer"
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

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="block text-xs font-medium tracking-wide uppercase text-muted">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="alex@example.com"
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
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-xs font-medium tracking-wide uppercase text-muted">
                  Note <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Tell us which features matter most to you."
                  className="w-full resize-none rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted/55 transition-colors focus:border-forest focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <SoapBubbleButton
                  type="submit"
                  {...SUBTLE_LIGHT_BUBBLE}
                  tint={`${theme.primary}12`}
                  className="group min-h-[46px] gap-3 whitespace-nowrap text-xs font-semibold tracking-wide uppercase"
                  style={{ color: theme.primary, padding: '6px 8px 6px 24px' }}
                >
                  <span>Ask about {selectedProduct.shortName}</span>
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border bg-white/45"
                    style={{ borderColor: `${theme.primary}40` }}
                  >
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </SoapBubbleButton>
                <span className="text-xs text-muted">
                  Personal reply from the Maloxie team.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
