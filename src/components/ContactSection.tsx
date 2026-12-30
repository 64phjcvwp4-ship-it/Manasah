import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SoapBubbleButton } from './soap-bubble';
import { SUBTLE_DARK_BUBBLE } from './soap-bubble/subtle-preset';
import { AnimatedContent } from './AnimatedContent';
import { MALOXIE_PRODUCTS, SUPPORT_EMAIL } from '../data/content';
import { productIdToAuraTone } from '../lib/luminousPress';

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
  const auraTone = productIdToAuraTone(selectedProduct.id);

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
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-16 sm:px-10 sm:py-28"
    >
      <div className="grid grid-cols-1 gap-10 border-t border-white/[0.09] pt-14 sm:gap-12 sm:pt-16 lg:grid-cols-12 lg:gap-16">
        <AnimatedContent distance={30} duration={0.75} className="lg:col-span-5 space-y-5">
          <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
            Concierge & support
          </p>
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-white sm:text-4xl text-balance leading-[1.12]">
            Questions before you buy
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-white/60">
            Not sure whether a single app or the complete Maloxie Forge suite fits best? Send a note and we will point you to the right setup.
          </p>
          <div className="pt-4 space-y-2 text-sm text-white/55">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-block break-all font-medium text-white underline underline-offset-4 decoration-white/30 transition-colors hover:decoration-white"
            >
              {SUPPORT_EMAIL}
            </a>
            <p>Direct replies for licensing, bundles, and app questions.</p>
          </div>
        </AnimatedContent>

        <AnimatedContent distance={36} duration={0.8} delay={0.1} className="lg:col-span-7">
          {submittedInfo ? (
            <div
              data-aura-surface=""
              data-aura-tone="emerald"
              className="maloxie-wt-stage rounded-[26px] border border-white/[0.12] p-8 sm:p-10 space-y-4"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(16,16,19,0.84) 40%, rgba(9,9,11,0.98) 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
              }}
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="font-display text-3xl font-medium text-white">
                Message received, {submittedInfo.name}.
              </h3>
              <p className="max-w-md text-[15px] leading-relaxed text-white/65">
                We noted your question about{' '}
                <span className="font-medium text-white">{submittedInfo.productName}</span>{' '}
                and will follow up shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedInfo(null)}
                className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full border border-white/[0.18] bg-white/[0.06] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.14] cursor-pointer"
              >
                Send another question
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              data-aura-surface=""
              data-aura-tone={auraTone}
              className="rounded-[24px] border border-white/[0.11] p-5 sm:rounded-[26px] sm:p-10 space-y-6"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.075) 0%, rgba(16,16,19,0.82) 38%, rgba(9,9,11,0.98) 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255,255,255,0.10), 0 28px 70px -24px rgba(0,0,0,0.75)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="contact-product" className="block text-xs font-medium tracking-wide uppercase text-white/55">
                    Product
                  </label>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: selectedProduct.isFlagship ? '#ffffff' : theme.primary }}
                    />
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
                    className="w-full rounded-xl border border-white/[0.12] bg-white/[0.05] px-4 py-2.5 text-sm text-white transition-colors focus:border-white/35 focus:outline-none"
                  >
                    {MALOXIE_PRODUCTS.map((product) => (
                      <option key={product.id} value={product.id} className="bg-[#0e0e11] text-white">
                        {product.name}
                        {product.isFlagship ? ' (All 5 in one)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="block text-xs font-medium tracking-wide uppercase text-white/55">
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
                    className={`w-full rounded-xl border bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-white/35 transition-colors focus:border-white/35 focus:outline-none ${
                      errors.name ? 'border-red-400' : 'border-white/[0.12]'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-400" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="block text-xs font-medium tracking-wide uppercase text-white/55">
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
                    className={`w-full rounded-xl border bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-white/35 transition-colors focus:border-white/35 focus:outline-none ${
                      errors.email ? 'border-red-400' : 'border-white/[0.12]'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-400" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-xs font-medium tracking-wide uppercase text-white/55">
                  Note <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Tell us which features matter most to you."
                  className="w-full resize-none rounded-xl border border-white/[0.12] bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-white/35 transition-colors focus:border-white/35 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <SoapBubbleButton
                  type="submit"
                  {...SUBTLE_DARK_BUBBLE}
                  tint="rgba(255, 255, 255, 0.1)"
                  className="group min-h-[46px] max-w-full gap-2.5 whitespace-nowrap text-[11px] font-semibold tracking-wide uppercase text-white sm:gap-3 sm:text-xs"
                  style={{ color: '#ffffff', padding: '6px 8px 6px 20px' }}
                >
                  <span>Ask about {selectedProduct.shortName}</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10">
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </SoapBubbleButton>
                <span className="text-xs text-white/48">
                  Personal reply from the Maloxie team.
                </span>
              </div>
            </form>
          )}
        </AnimatedContent>
      </div>
    </section>
  );
}
