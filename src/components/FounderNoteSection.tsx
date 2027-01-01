import { AnimatedContent } from './AnimatedContent';
import { SUPPORT_EMAIL } from '../data/content';

export function FounderNoteSection() {
  return (
    <section
      id="founder-note"
      aria-label="Why Maloxie was built"
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 pb-6 pt-14 sm:px-10 sm:pb-10 sm:pt-20 text-[#111315]"
    >
      <AnimatedContent
        distance={28}
        duration={0.8}
        className="grid grid-cols-1 gap-8 border-b border-black/[0.09] pb-14 sm:pb-20 lg:grid-cols-12 lg:gap-14"
      >
        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-2.5">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#111315]/52">
              A quick note
            </p>
            <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111315] sm:text-3xl text-balance leading-[1.14]">
              Why I built Maloxie
            </h2>
          </div>

          <div className="max-w-[340px] overflow-hidden rounded-[20px] border border-black/[0.08] bg-[#ecece8] shadow-[0_24px_60px_-28px_rgba(17,19,21,0.16)] lg:max-w-none">
            <img
              src="/assets/editorial/founder-studio.webp"
              alt="Minimalist white studio workspace with warm glowing floor lamp, dark lounge chair, and clean desk"
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover object-[50%_62%]"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-5 lg:col-span-8 max-w-2xl text-[15px] leading-[1.78] text-[#111315]/76 sm:text-[16px]">
          <p>
            Every time I tried to build a steadier routine, the tools themselves became the friction. My workouts lived in one subscription app, meals in a fragile spreadsheet, habits in a tracker that punished me for taking a needed rest day, and deadlines buried inside Notes. Instead of supporting my discipline, my software was quietly draining it.
          </p>
          <p>
            I didn’t want another social feed, hollow gamification, or five separate monthly charges competing for my attention. I wanted calm, sharp, offline-ready workspaces that respect your focus—tools that open instantly and have the quiet decency to get out of the way while you do the actual work.
          </p>
          <p>
            That is why I built Maloxie. If a single app solves the chaos of your week, start there. If you’d rather have everything under one roof—built to last, with no recurring fees—Forge is ready for you. And if anything ever feels off on your device, email{' '}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-medium text-[#111315] underline underline-offset-4 decoration-[#111315]/30 transition-colors hover:decoration-[#111315]"
            >
              {SUPPORT_EMAIL}
            </a>{' '}
            and we’ll help you directly. No ticket queues, no canned replies—just the team who built it.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08]">
            <div>
              <p className="font-display text-lg font-medium text-[#111315]">
                The Maloxie Team
              </p>
              <p className="text-xs text-[#111315]/52">
                Founded & built by the Maloxie Team · 14-day troubleshooting & refund guarantee
              </p>
            </div>
            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#111315]/48">
              Built for calm daily momentum
            </span>
          </div>
        </div>
      </AnimatedContent>
    </section>
  );
}
