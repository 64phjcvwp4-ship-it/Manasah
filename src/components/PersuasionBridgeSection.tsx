import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatedContent } from './AnimatedContent';
import {
  FORGE_PER_APP_PRICE,
  MALOXIE_PRODUCTS,
  STANDALONE_PRODUCTS,
  formatPrice,
  type MaloxieProduct,
} from '../data/content';

interface StackItem {
  id: string;
  label: string;
  benchmarkName: string;
  monthlyCost: number;
  annualCost: number;
  lifetimeNote?: string;
  timeNote: string;
  defaultChecked: boolean;
}

const STACK_ITEMS: StackItem[] = [
  {
    id: 'habit',
    label: 'Habit tracker',
    benchmarkName: 'Popular habit tracker',
    monthlyCost: 8.99,
    annualCost: 49.99,
    lifetimeNote: '$119.99 lifetime',
    timeNote: 'Freeze Tokens & 16-week view without extra plugins',
    defaultChecked: true,
  },
  {
    id: 'workout',
    label: 'Workout log',
    benchmarkName: 'Popular workout log',
    monthlyCost: 2.99,
    annualCost: 23.99,
    lifetimeNote: '$74.99 lifetime',
    timeNote: '1-tap splits, live volume math & PR tracking built in',
    defaultChecked: true,
  },
  {
    id: 'meal',
    label: 'Meal & nutrition planner',
    benchmarkName: 'Popular meal & macro app',
    monthlyCost: 19.99,
    annualCost: 79.99,
    timeNote: '7-day board auto-builds your scaled grocery list',
    defaultChecked: true,
  },
  {
    id: 'study',
    label: 'Study & focus timer',
    benchmarkName: 'Popular study & focus app',
    monthlyCost: 7.99,
    annualCost: 35.99,
    timeNote: 'Coursework, countdowns & timers on one calm screen',
    defaultChecked: false,
  },
  {
    id: 'body',
    label: 'Body progress tracker',
    benchmarkName: 'Popular body & trend tracker',
    monthlyCost: 11.99,
    annualCost: 71.99,
    timeNote: 'Smoothed trendlines beside private check-in photos',
    defaultChecked: false,
  },
];

const ALL_FIVE_MONTHLY_TOTAL = STACK_ITEMS.reduce((sum, item) => sum + item.monthlyCost, 0);
const ALL_FIVE_ANNUAL_TOTAL = STACK_ITEMS.reduce((sum, item) => sum + item.annualCost, 0);
const ALL_ACCESS_MONTHLY_PRICE = 20;
const FIVE_APPS_MONTHLY_PRICE = 13;
const MONTHLY_SAVINGS_PCT = Math.round(
  ((ALL_FIVE_MONTHLY_TOTAL - ALL_ACCESS_MONTHLY_PRICE) / ALL_FIVE_MONTHLY_TOTAL) * 100
);

interface BridgeRow {
  productId: string;
  area: string;
  before: string;
  after: string;
}

const BRIDGE_ROWS: BridgeRow[] = [
  {
    productId: 'habit',
    area: 'Daily habits',
    before: 'One sick day breaks a 40-day streak and you quit the app entirely.',
    after: 'Freeze Tokens shield rest days and a 16-week grid shows the real consistency.',
  },
  {
    productId: 'workout',
    area: 'Training',
    before: 'Scrolling old Notes between sets trying to remember last week’s weights.',
    after: 'One-tap splits, live volume math, auto PRs, and clear deload signals.',
  },
  {
    productId: 'meal',
    area: 'Meals & groceries',
    before: 'Staring at the fridge at 7 PM and buying random groceries twice a week.',
    after: '18 photographed meals, a 7-day board, and an auto-scaled shopping list.',
  },
  {
    productId: 'study',
    area: 'Deep focus',
    before: 'Deadlines hiding across syllabi until cram week hits all at once.',
    after: 'Balanced weekly study blocks, exam countdowns, and calm focus timers.',
  },
  {
    productId: 'body',
    area: 'Body progress',
    before: 'Daily scale noise making a good week feel like zero progress.',
    after: 'Smoothed trendlines paired with private side-by-side check-in photos.',
  },
];

interface PersuasionBridgeSectionProps {
  onSelectProduct: (product: MaloxieProduct) => void;
  onScrollToForge: () => void;
  onScrollToPricing?: () => void;
}

export function PersuasionBridgeSection({
  onSelectProduct,
  onScrollToForge,
  onScrollToPricing,
}: PersuasionBridgeSectionProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    STACK_ITEMS.filter((item) => item.defaultChecked).map((item) => item.id)
  );

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const monthlyTotal = STACK_ITEMS.filter((item) => selectedIds.includes(item.id)).reduce(
    (sum, item) => sum + item.monthlyCost,
    0
  );
  const annualFromMonthly = monthlyTotal * 12;
  const monthlySavings = Math.max(0, monthlyTotal - ALL_ACCESS_MONTHLY_PRICE);
  const yearlySavings = monthlySavings * 12;
  const handlePrimaryCta = onScrollToPricing ?? onScrollToForge;

  return (
    <section
      id="why-maloxie"
      aria-label="Why people switch to Maloxie"
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 pb-8 pt-16 sm:px-10 sm:pb-12 sm:pt-24 text-[#111315]"
    >
      {/* Verified Product & Value Statistics Strip — led by Monthly Plans */}
      <AnimatedContent
        distance={24}
        duration={0.7}
        className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-black/[0.09] pb-12 pt-10 sm:gap-x-10 sm:gap-y-10 sm:pb-16 sm:pt-12 lg:grid-cols-3"
      >
        <div className="space-y-1.5">
          <p className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-none tracking-[-0.03em] text-[#111315] tabular-nums">
            {STANDALONE_PRODUCTS.length} in 1
          </p>
          <p className="text-xs font-medium text-[#111315]">
            {MALOXIE_PRODUCTS.length} focused products total
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55">
            All 5 standalone apps united inside Maloxie Forge
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-none tracking-[-0.03em] text-emerald-700 tabular-nums">
            $20/mo
          </p>
          <p className="text-xs font-medium text-[#111315]">
            All-Access Monthly (reg. $40/mo)
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55">
            All 5 apps + Forge, cancel anytime · or $13/mo for 5 apps
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-none tracking-[-0.03em] text-[#111315] tabular-nums">
            {MONTHLY_SAVINGS_PCT}% less
          </p>
          <p className="text-xs font-medium text-[#111315]">
            vs. 5 monthly competitor apps
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55 tabular-nums">
            $20/mo vs. {formatPrice(ALL_FIVE_MONTHLY_TOTAL)}/mo billed separately
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-none tracking-[-0.03em] text-[#111315] tabular-nums">
            1M+
          </p>
          <p className="text-xs font-medium text-[#111315]">
            Digital licenses supported
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55">
            Instant digital delivery with no physical inventory cap
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-none tracking-[-0.03em] text-[#111315]">
            Scalable
          </p>
          <p className="text-xs font-medium text-[#111315]">
            Cloud storage & sync
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55">
            Cloud-backed accounts paired with offline-ready local entries
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-none tracking-[-0.03em] text-[#111315]">
            14-day
          </p>
          <p className="text-xs font-medium text-[#111315]">
            Direct support & refund window
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55">
            Personal help on any device, no ticket queues
          </p>
        </div>
      </AnimatedContent>

      {/* Part 1: Mirror their reality + Agree before disagreeing */}
      <div className="grid grid-cols-1 gap-10 border-t border-black/[0.09] pt-12 sm:pt-16 lg:grid-cols-12 lg:items-start lg:gap-14">
        <AnimatedContent distance={26} duration={0.75} className="space-y-6 lg:col-span-5">
          <div className="space-y-4">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#111315]/52">
              01 · What usually happens
            </p>
            <h2 className="font-display text-[clamp(1.65rem,3vw,2.55rem)] font-medium leading-[1.1] tracking-[-0.025em] text-[#111315] text-balance">
              Your current setup works—until it starts costing you momentum.
            </h2>
          </div>

          <div className="overflow-hidden rounded-[20px] border border-black/[0.08] bg-[#e9e8e3] shadow-[0_24px_60px_-28px_rgba(17,19,21,0.16)]">
            <img
              src="/assets/editorial/momentum-hills.webp"
              alt="Minimalist layered landscape with golden grass, pale silver ridges, and calm dark rolling hills under a quiet sky"
              loading="lazy"
              decoding="async"
              className="aspect-[3/2] w-full object-cover object-[50%_72%]"
            />
          </div>
        </AnimatedContent>

        <AnimatedContent
          distance={28}
          duration={0.8}
          delay={0.06}
          className="space-y-5 lg:col-span-7 lg:self-center text-[15px] leading-[1.7] text-[#111315]/74 sm:text-base"
        >
          <p>
            Using Notes, spreadsheets, or a couple of standalone trackers actually makes sense at first. They are already on your phone, quick to open, and take zero setup.
          </p>
          <p>
            The leak shows up a few months in: workouts sit in one app, meals in another, study notes in a third, and streaks break the moment you take one planned rest day. Before you notice, you are juggling five logins, ignoring noisy notifications, and paying multiple monthly renewals just to see one week clearly.
          </p>
          <p className="font-medium text-[#111315]">
            Maloxie replaces all five with one calm monthly plan—$13/mo for all 5 standalone apps, or $20/mo for All-Access including Maloxie Forge. Cancel anytime.
          </p>
        </AnimatedContent>
      </div>

      {/* Part 2: Interactive monthly stack comparison against verified competitor prices */}
      <AnimatedContent
        distance={30}
        duration={0.8}
        delay={0.08}
        className="mt-14 grid grid-cols-1 gap-8 border-t border-black/[0.09] pt-12 sm:mt-20 sm:pt-16 lg:grid-cols-12 lg:gap-12"
      >
        <div className="space-y-5 lg:col-span-7">
          <div className="space-y-2">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#111315]/52">
              02 · Price & time comparison
            </p>
            <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111315] sm:text-3xl text-balance">
              One monthly plan vs. paying five apps separately
            </h3>
            <p className="text-sm leading-relaxed text-[#111315]/64">
              Check the tools you use today to compare published monthly rates side by side with Maloxie All-Access Monthly ($20/mo).
            </p>
          </div>

          <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {STACK_ITEMS.map((item) => {
              const checked = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-black/[0.02] px-1 -mx-1 rounded-lg"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-[#111315] bg-[#111315] text-white'
                          : 'border-black/25 bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111315]">
                        {item.label}{' '}
                        <span className="font-normal text-[#111315]/50">
                          · vs. {item.benchmarkName}
                        </span>
                      </p>
                      <p className="text-xs text-[#111315]/54 truncate">{item.timeNote}</p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      checked ? 'text-[#111315] font-medium' : 'text-[#111315]/42'
                    }`}
                  >
                    {formatPrice(item.monthlyCost)}/mo
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-[#111315]/48">
            Estimates based on typical US published rates for comparable standalone apps ({formatPrice(ALL_FIVE_MONTHLY_TOTAL)}/mo billed monthly, or {formatPrice(ALL_FIVE_ANNUAL_TOTAL)}/yr on annual plans). Regional pricing and features vary.
          </p>
        </div>

        {/* Clean elevated comparison readout promoting Monthly Plans */}
        <div className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between gap-6 rounded-[22px] border border-black/[0.08] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(17,19,21,0.10)] sm:p-8">
            <div className="space-y-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-black/[0.08] pb-4">
                <div>
                  <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#111315]/55">
                    Selected apps ({selectedIds.length})
                  </span>
                  <p className="text-xs text-[#111315]/48">
                    Separate logins & bills
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-sans text-2xl font-semibold text-rose-700">
                    {formatPrice(monthlyTotal)}
                    <span className="text-xs font-normal text-[#111315]/50">/mo</span>
                  </p>
                  <p className="font-mono text-[11px] text-[#111315]/48">
                    {formatPrice(annualFromMonthly)}/yr billed monthly
                  </p>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-4 border-b border-black/[0.08] pb-4">
                <div>
                  <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#111315]">
                    All-Access Monthly
                  </span>
                  <p className="text-xs text-[#111315]/55">All 5 apps + Forge · cancel anytime</p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-sans text-3xl font-semibold text-emerald-700">
                    $20
                    <span className="text-sm font-normal text-[#111315]/55">/mo</span>
                  </p>
                  <p className="font-mono text-[11px] text-emerald-700/90">
                    or $13/mo (5 apps)
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                {monthlyTotal > 0 ? (
                  <>
                    <p className="font-display text-xl font-medium tracking-[-0.015em] text-[#111315] tabular-nums">
                      {monthlySavings > 0
                        ? `Save ${formatPrice(monthlySavings)}/mo (${formatPrice(yearlySavings)}/yr).`
                        : `Start for just $13/mo or $20/mo with Forge.`}
                    </p>
                    <p className="text-xs leading-relaxed text-[#111315]/60 tabular-nums">
                      {monthlySavings > 0
                        ? `Instead of ${formatPrice(monthlyTotal)}/mo across ${selectedIds.length} separate apps, get all 5 plus Forge in one calm workspace—with zero long-term lock-in.`
                        : 'Select two or more apps to see how fast one monthly plan beats separate bills.'}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[#111315]/62">
                    Pick at least one category above to compare monthly subscriptions against Maloxie All-Access Monthly.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="group inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#111315] px-6 text-xs font-medium tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#23272b]"
              >
                <span>Start monthly · from $13/mo</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onScrollToForge}
                className="w-full cursor-pointer text-center text-[11px] text-[#111315]/52 underline underline-offset-4 decoration-black/20 transition-colors hover:text-[#111315]"
              >
                Or see one-time Maloxie Forge ($30 once · ${FORGE_PER_APP_PRICE}/app)
              </button>
            </div>
          </div>
        </div>
      </AnimatedContent>

      {/* Part 2b: Clean Head-to-Head Price Table (Monthly Focus) */}
      <AnimatedContent
        distance={26}
        duration={0.8}
        delay={0.06}
        className="mt-12 rounded-[22px] border border-black/[0.08] bg-white p-5 shadow-[0_18px_50px_-28px_rgba(17,19,21,0.10)] sm:p-8"
      >
        <div className="flex flex-col justify-between gap-2 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#111315]/50">
              Side-by-side breakdown
            </p>
            <h4 className="mt-1 font-display text-xl font-medium tracking-[-0.015em] text-[#111315] sm:text-2xl">
              Separate monthly apps vs. Maloxie monthly plans
            </h4>
          </div>
          <p className="text-xs text-[#111315]/55 tabular-nums">
            Two lifetime standalone apps alone often total $190+
          </p>
        </div>

        <div className="hidden grid-cols-12 gap-4 border-b border-black/[0.1] pb-2.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[#111315]/50 md:grid">
          <span className="col-span-3">Category</span>
          <span className="col-span-3">Comparable app</span>
          <span className="col-span-3">Published pricing</span>
          <span className="col-span-3 text-right">Maloxie</span>
        </div>

        <div className="divide-y divide-black/[0.07]">
          {STACK_ITEMS.map((item) => (
            <div
              key={`table-${item.id}`}
              className="grid grid-cols-1 gap-1.5 py-3.5 text-sm md:grid-cols-12 md:items-center md:gap-4"
            >
              <span className="font-medium text-[#111315] md:col-span-3">{item.label}</span>
              <span className="text-[#111315]/68 md:col-span-3">{item.benchmarkName}</span>
              <span className="font-mono text-xs text-rose-700/90 tabular-nums md:col-span-3">
                {formatPrice(item.monthlyCost)}/mo ({formatPrice(item.annualCost)}/yr annual)
                {item.lifetimeNote ? ` · ${item.lifetimeNote}` : ''}
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums md:col-span-3 md:text-right">
                Included in ${FIVE_APPS_MONTHLY_PRICE}/mo & ${ALL_ACCESS_MONTHLY_PRICE}/mo
              </span>
            </div>
          ))}

          <div className="grid grid-cols-1 gap-1.5 pt-4 text-sm md:grid-cols-12 md:items-center md:gap-4">
            <span className="font-display text-base font-semibold text-[#111315] md:col-span-3">
              All 5 combined
            </span>
            <span className="text-[#111315]/68 md:col-span-3">5 separate subscriptions</span>
            <span className="font-mono text-sm font-semibold text-rose-700 tabular-nums md:col-span-3">
              {formatPrice(ALL_FIVE_MONTHLY_TOTAL)}/mo ({formatPrice(ALL_FIVE_ANNUAL_TOTAL)}/yr annual)
            </span>
            <span className="font-mono text-sm font-semibold text-emerald-700 tabular-nums md:col-span-3 md:text-right">
              $13/mo (5 Apps) · $20/mo (All-Access)
            </span>
          </div>
        </div>
      </AnimatedContent>

      {/* Part 3: Before -> After bridge table (show the shift, not a dry manual) */}
      <AnimatedContent
        distance={28}
        duration={0.8}
        delay={0.08}
        className="mt-14 border-t border-black/[0.09] pt-12 sm:mt-20 sm:pt-16"
      >
        <div className="flex flex-col justify-between gap-4 pb-7 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#111315]/52">
              03 · Before → After
            </p>
            <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111315] sm:text-3xl">
              What actually changes in your week
            </h3>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-[#111315]/58">
            Click any row to inspect the full app walkthrough before you decide.
          </p>
        </div>

        <div className="hidden grid-cols-12 gap-6 pb-3 font-mono text-[10px] tracking-[0.12em] uppercase text-[#111315]/48 md:grid">
          <span className="col-span-3">Area</span>
          <span className="col-span-4">Before (scattered tools)</span>
          <span className="col-span-5">After (with Maloxie)</span>
        </div>

        <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {BRIDGE_ROWS.map((row) => {
            const product = STANDALONE_PRODUCTS.find((p) => p.id === row.productId);
            return (
              <button
                key={row.productId}
                type="button"
                onClick={() => product && onSelectProduct(product)}
                className="group grid w-full cursor-pointer grid-cols-1 gap-3 py-5 text-left transition-colors hover:bg-black/[0.02] md:grid-cols-12 md:items-center md:gap-6 px-2 -mx-2 rounded-lg"
              >
                <div className="flex items-center gap-3 md:col-span-3">
                  {product && (
                    <img
                      src={product.icon}
                      alt=""
                      width={28}
                      height={28}
                      loading="lazy"
                      decoding="async"
                      className="h-7 w-7 shrink-0 rounded-md object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  )}
                  <span className="font-display text-base font-medium text-[#111315]">
                    {row.area}
                  </span>
                </div>

                <div className="md:col-span-4">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.1em] text-rose-700/80 md:hidden">
                    Before
                  </span>
                  <p className="text-[13px] leading-relaxed text-[#111315]/55">
                    {row.before}
                  </p>
                </div>

                <div className="flex items-start justify-between gap-4 md:col-span-5 md:items-center">
                  <div>
                    <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.1em] text-emerald-700 md:hidden">
                      After
                    </span>
                    <p className="text-[13px] font-medium leading-relaxed text-[#111315]">
                      {row.after}
                    </p>
                  </div>
                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 text-[#111315]/35 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#111315] md:mt-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </AnimatedContent>
    </section>
  );
}
