import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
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
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 pb-16 pt-10 sm:px-10 sm:pb-24 sm:pt-14 text-[#111315]"
    >
      <div className="grid grid-cols-1 gap-10 pt-6 sm:gap-12 sm:pt-8 lg:grid-cols-12 lg:gap-16">
        <AnimatedContent distance={30} duration={0.75} className="lg:col-span-5 space-y-5">
          <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#111315]/55">
            Concierge & support
          </p>
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111315] sm:text-4xl text-balance leading-[1.12]">
            Questions before you buy
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-[#111315]/68">
            Not sure whether a single app or the complete Maloxie Forge suite fits best? Send a note and we will point you to the right setup.
          </p>
          <div className="pt-4 space-y-2 text-sm text-[#111315]/62">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-block break-all font-medium text-[#111315] underline underline-offset-4 decoration-[#111315]/30 transition-colors hover:decoration-[#111315]"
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
              className="maloxie-wt-stage rounded-[26px] border border-black/[0.09] bg-white p-8 shadow-[0_24px_60px_-24px_rgba(17,19,21,0.12)] sm:p-10 space-y-4"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-600/20 bg-emerald-50 text-emerald-700">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="font-display text-3xl font-medium text-[#111315]">
                Message received, {submittedInfo.name}.
              </h3>
              <p className="max-w-md text-[15px] leading-relaxed text-[#111315]/68">
                We noted your question about{' '}
                <span className="font-medium text-[#111315]">{submittedInfo.productName}</span>{' '}
                and will follow up shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedInfo(null)}
                className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full border border-black/15 bg-[#f5f5f2] px-5 py-2 text-xs font-medium text-[#111315] transition-colors hover:bg-[#111315] hover:text-white cursor-pointer"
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
              className="rounded-[24px] border border-black/[0.09] bg-white p-5 shadow-[0_28px_70px_-28px_rgba(17,19,21,0.12)] sm:rounded-[26px] sm:p-10 space-y-6"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="contact-product" className="block text-xs font-medium tracking-wide uppercase text-[#111315]/58">
                    Product
                  </label>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111315]/75">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: selectedProduct.isFlagship ? '#111315' : theme.primary }}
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
                    className="w-full rounded-xl border border-black/[0.12] bg-[#f8f8f6] px-4 py-2.5 text-sm text-[#111315] transition-colors focus:border-[#111315]/45 focus:bg-white focus:outline-none"
                  >
                    {MALOXIE_PRODUCTS.map((product) => (
                      <option key={product.id} value={product.id} className="bg-white text-[#111315]">
                        {product.name}
                        {product.isFlagship ? ' (All 5 in one)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="block text-xs font-medium tracking-wide uppercase text-[#111315]/58">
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
                    className={`w-full rounded-xl border bg-[#f8f8f6] px-4 py-2.5 text-sm text-[#111315] placeholder:text-[#111315]/38 transition-colors focus:border-[#111315]/45 focus:bg-white focus:outline-none ${
                      errors.name ? 'border-red-500' : 'border-black/[0.12]'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="block text-xs font-medium tracking-wide uppercase text-[#111315]/58">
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
                    className={`w-full rounded-xl border bg-[#f8f8f6] px-4 py-2.5 text-sm text-[#111315] placeholder:text-[#111315]/38 transition-colors focus:border-[#111315]/45 focus:bg-white focus:outline-none ${
                      errors.email ? 'border-red-500' : 'border-black/[0.12]'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-xs font-medium tracking-wide uppercase text-[#111315]/58">
                  Note <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Tell us which features matter most to you."
                  className="w-full resize-none rounded-xl border border-black/[0.12] bg-[#f8f8f6] px-4 py-2.5 text-sm text-[#111315] placeholder:text-[#111315]/38 transition-colors focus:border-[#111315]/45 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  className="group inline-flex min-h-[46px] max-w-full cursor-pointer items-center gap-3 whitespace-nowrap rounded-full bg-[#111315] py-1.5 pl-6 pr-2 text-[11px] font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#24282d] focus-visible:outline-[#111315] sm:text-xs"
                >
                  <span>Ask about {selectedProduct.shortName}</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10">
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
                <span className="text-xs text-[#111315]/52">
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
