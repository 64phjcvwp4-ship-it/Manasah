import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { AnimatedContent } from './AnimatedContent';
import { SUPPORT_EMAIL } from '../data/content';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What happens right after checkout on Gumroad?',
    answer:
      'Checkout is handled securely by Gumroad—no card details touch this site. Immediately after payment, Gumroad sends a receipt email containing your live app link and personal license key. You can also come back to your Maloxie bag and save the receipt and license key privately in your Google-synced library.',
  },
  {
    question: 'How do license keys work?',
    answer:
      'Each Gumroad purchase issues a unique license key tied to your email address. Enter it once when launching your app to unlock full access. Keeping a copy inside your Maloxie library lets you pull it up from any phone, tablet, or laptop without digging through old emails.',
  },
  {
    question: 'Can I install the apps on my Home Screen and use them offline?',
    answer:
      'Yes. Open your live app link in Safari (iPhone/iPad) or Chrome (Android/desktop) and choose “Add to Home Screen” or “Install app.” Core screens launch like a native app without a browser bar, and your local entries stay available even when your connection drops.',
  },
  {
    question: 'Can I upgrade from a single app to Maloxie Forge later?',
    answer:
      'Yes. If you start with one standalone app ($14) and decide you want the full Maloxie Forge suite ($30 one-time), email us with your Gumroad receipt email and we will send you a personal upgrade discount so you do not pay twice for the app you already own.',
  },
  {
    question: 'Monthly plan vs. one-time purchase — which should I choose?',
    answer:
      'Monthly plans are the easiest way to start without a large upfront commitment: $13/mo unlocks all 5 standalone apps, or $20/mo (All-Access Monthly) adds the unified Maloxie Forge workspace—both cancelable anytime. If you already know you want everything long-term with zero renewals, one-time licenses are also available ($14 per app or $30 for Maloxie Forge).',
  },
  {
    question: 'What is your refund policy?',
    answer:
      'Because these are instant digital apps, reach out within 14 days if an app does not work as expected on your device or you bought the wrong plan by mistake. Email us your Gumroad receipt ID and we will help troubleshoot or arrange a refund.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-16 sm:px-10 sm:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <AnimatedContent distance={28} duration={0.7} className="space-y-4 lg:col-span-4">
          <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/50">
            FAQ · Buyer guide
          </p>
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-white sm:text-4xl text-balance">
            Before you buy
          </h2>
          <p className="text-sm leading-relaxed text-white/58">
            Quick answers on Gumroad checkout, license keys, Home Screen install, upgrades, and refunds.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Maloxie%20Question`}
            className="inline-flex min-h-[40px] items-center gap-1.5 pt-2 text-xs font-medium text-white/75 underline underline-offset-8 decoration-white/25 transition-colors hover:text-white hover:decoration-white"
          >
            <span>Still have a question? Email us</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </AnimatedContent>

        <div className="lg:col-span-8">
          <div className="divide-y divide-white/[0.10] border-y border-white/[0.10]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const triggerId = `faq-trigger-${idx}`;
              return (
                <div key={item.question}>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-white cursor-pointer"
                  >
                    <span
                      className={`font-sans text-[15px] font-medium leading-snug sm:text-base ${
                        isOpen ? 'text-white' : 'text-white/80'
                      }`}
                    >
                      {item.question}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-white/50 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-6 text-sm leading-relaxed text-white/58">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
