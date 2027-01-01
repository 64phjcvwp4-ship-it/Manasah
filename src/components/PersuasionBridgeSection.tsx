import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatedContent } from './AnimatedContent';
import {
  FORGE_PER_APP_PRICE,
  FORGE_PRODUCT,
  MALOXIE_PRODUCTS,
  STANDALONE_PRODUCTS,
  formatPrice,
  type MaloxieProduct,
} from '../data/content';

interface StackItem {
  id: string;
  label: string;
  benchmarkName: string;
  annualCost: number;
  monthlyNote: string;
  lifetimeNote?: string;
  maloxiePrice: number;
  timeNote: string;
  defaultChecked: boolean;
}

const STACK_ITEMS: StackItem[] = [
  {
    id: 'habit',
    label: 'Habit tracker',
    benchmarkName: 'Habitify Pro',
    annualCost: 49.99,
    monthlyNote: '$8.99/mo',
    lifetimeNote: '$119.99 lifetime',
    maloxiePrice: 14,
    timeNote: 'Freeze Tokens & 16-week view without extra plugins',
    defaultChecked: true,
  },
  {
    id: 'workout',
    label: 'Workout log',
    benchmarkName: 'Hevy Pro',
    annualCost: 23.99,
    monthlyNote: '$2.99–$3.99/mo',
    lifetimeNote: '$74.99 lifetime',
    maloxiePrice: 14,
    timeNote: '1-tap splits, live volume math & PR tracking built in',
    defaultChecked: true,
  },
  {
    id: 'meal',
    label: 'Meal & nutrition planner',
    benchmarkName: 'MyFitnessPal Premium',
    annualCost: 79.99,
    monthlyNote: '$19.99/mo',
    maloxiePrice: 14,
    timeNote: '7-day board auto-builds your scaled grocery list',
    defaultChecked: true,
  },
  {
    id: 'study',
    label: 'Study & focus timer',
    benchmarkName: 'Quizlet Plus',
    annualCost: 35.99,
    monthlyNote: '$7.99/mo',
    maloxiePrice: 14,
    timeNote: 'Coursework, countdowns & timers on one calm screen',
    defaultChecked: false,
  },
  {
    id: 'body',
    label: 'Body progress tracker',
    benchmarkName: 'MacroFactor',
    annualCost: 71.99,
    monthlyNote: '$11.99/mo',
    maloxiePrice: 14,
    timeNote: 'Smoothed trendlines beside private check-in photos',
    defaultChecked: false,
  },
];

const ALL_FIVE_ANNUAL_TOTAL = STACK_ITEMS.reduce((sum, item) => sum + item.annualCost, 0);
const ALL_FIVE_SAVINGS_PCT = Math.round(
  ((ALL_FIVE_ANNUAL_TOTAL - FORGE_PRODUCT.price) / ALL_FIVE_ANNUAL_TOTAL) * 100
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
}

export function PersuasionBridgeSection({
  onSelectProduct,
  onScrollToForge,
}: PersuasionBridgeSectionProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    STACK_ITEMS.filter((item) => item.defaultChecked).map((item) => item.id)
  );

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const annualTotal = STACK_ITEMS.filter((item) => selectedIds.includes(item.id)).reduce(
    (sum, item) => sum + item.annualCost,
    0
  );
  const twoYearTotal = annualTotal * 2;
  const equivMonthly = annualTotal / 12;
  const yearOneSavings = Math.max(0, annualTotal - FORGE_PRODUCT.price);
  const breakEvenDays =
    annualTotal > 0 ? Math.max(1, Math.round((FORGE_PRODUCT.price / annualTotal) * 365)) : 0;

  return (
    <section
      id="why-maloxie"
      aria-label="Why people switch to Maloxie"
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 pb-8 pt-16 sm:px-10 sm:pb-12 sm:pt-24 text-[#111315]"
    >
      {/* Verified Product & Value Statistics Strip */}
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
            ${FORGE_PER_APP_PRICE}/app
          </p>
          <p className="text-xs font-medium text-[#111315]">
            Inside Maloxie Forge once
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55">
            $30 one-time launch price (reg. $60 · zero renewals)
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-none tracking-[-0.03em] text-[#111315] tabular-nums">
            {ALL_FIVE_SAVINGS_PCT}% less
          </p>
          <p className="text-xs font-medium text-[#111315]">
            Year one vs. 5 separate apps
          </p>
          <p className="text-[11px] leading-snug text-[#111315]/55 tabular-nums">
            $30 once vs. {formatPrice(ALL_FIVE_ANNUAL_TOTAL)}/yr in typical annual plans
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
      <div className="grid grid-cols-1 gap-10 border-t border-black/[0.09] pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-14">
        <AnimatedContent distance={26} duration={0.75} className="space-y-4 lg:col-span-5">
          <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#111315]/52">
            01 · What usually happens
          </p>
          <h2 className="font-display text-[clamp(1.65rem,3vw,2.55rem)] font-medium leading-[1.1] tracking-[-0.025em] text-[#111315] text-balance">
            Your current setup works—until it starts costing you momentum.
          </h2>
        </AnimatedContent>

        <AnimatedContent
          distance={28}
          duration={0.8}
          delay={0.06}
          className="space-y-5 lg:col-span-7 text-[15px] leading-[1.7] text-[#111315]/74 sm:text-base"
        >
          <p>
            Using Notes, spreadsheets, or a couple of standalone trackers actually makes sense at first. They are already on your phone, quick to open, and take zero setup.
          </p>
          <p>
            The leak shows up a few months in: workouts sit in one app, meals in another, study notes in a third, and streaks break the moment you take one planned rest day. Before you notice, you are juggling five logins, ignoring noisy notifications, and quietly renewing annual subscriptions every year just to see one week clearly.
          </p>
          <p className="font-medium text-[#111315]">
            Maloxie gives you the calm alternative: single-purpose tools built to work together, priced once instead of billed forever.
          </p>
        </AnimatedContent>
      </div>

      {/* Part 2: Quantify the cost of "later" — interactive calculator using verified annual benchmarks */}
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
              Compare Maloxie Forge against popular annual apps
            </h3>
            <p className="text-sm leading-relaxed text-[#111315]/64">
              Check the categories you use today to see published annual competitor pricing side by side with paying $30 once for Maloxie Forge.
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
                    {formatPrice(item.annualCost)}/yr
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-[#111315]/48">
            Based on published US standard annual rates as of Jan 2027 ({STACK_ITEMS.map((i) => `${i.benchmarkName} ${formatPrice(i.annualCost)}/yr`).join(', ')}). Regional App Store/web pricing may vary. All trademarks belong to their respective owners.
          </p>
        </div>

        {/* Clean elevated comparison readout */}
        <div className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between gap-6 rounded-[22px] border border-black/[0.08] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(17,19,21,0.10)] sm:p-8">
            <div className="space-y-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-black/[0.08] pb-4">
                <div>
                  <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#111315]/55">
                    Selected apps ({selectedIds.length})
                  </span>
                  <p className="text-xs text-[#111315]/48">
                    Separate logins & renewals
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-sans text-2xl font-semibold text-rose-700">
                    {formatPrice(annualTotal)}
                    <span className="text-xs font-normal text-[#111315]/50">/yr</span>
                  </p>
                  <p className="font-mono text-[11px] text-[#111315]/48">
                    {formatPrice(equivMonthly)}/mo · {formatPrice(twoYearTotal)} in 2 yrs
                  </p>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-4 border-b border-black/[0.08] pb-4">
                <div>
                  <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#111315]">
                    Maloxie Forge
                  </span>
                  <p className="text-xs text-[#111315]/55">All 5 apps · 1 login · once</p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-sans text-3xl font-semibold text-emerald-700">
                    {formatPrice(FORGE_PRODUCT.price)}
                  </p>
                  <p className="font-mono text-[11px] text-emerald-700/90">
                    ${FORGE_PER_APP_PRICE}/app · no renewals
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                {annualTotal > 0 ? (
                  <>
                    <p className="font-display text-xl font-medium tracking-[-0.015em] text-[#111315] tabular-nums">
                      {yearOneSavings > 0
                        ? `Save ${formatPrice(yearOneSavings)} in year one alone.`
                        : `Breaks even in about ${breakEvenDays} days.`}
                    </p>
                    <p className="text-xs leading-relaxed text-[#111315]/60 tabular-nums">
                      {annualTotal > FORGE_PRODUCT.price
                        ? `At ${formatPrice(annualTotal)}/yr in separate renewals, Forge pays for itself in roughly ${breakEvenDays} days—and saves you bouncing between ${selectedIds.length} separate interfaces every day.`
                        : 'Select two or more apps to see how quickly a single $30 license pulls ahead.'}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[#111315]/62">
                    Pick at least one category above to compare published annual subscriptions against owning Maloxie Forge once.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onScrollToForge}
              className="group inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#111315] px-6 text-xs font-medium tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#23272b]"
            >
              <span>See Maloxie Forge · $30 once</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </AnimatedContent>

      {/* Part 2b: Clean Head-to-Head Price Table (Competitors vs. Maloxie) */}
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
              Single app or all 5 together
            </h4>
          </div>
          <p className="text-xs text-[#111315]/55 tabular-nums">
            Habitify Pro + Hevy Pro lifetime alone = $194.98 for 2 apps
          </p>
        </div>

        <div className="hidden grid-cols-12 gap-4 border-b border-black/[0.1] pb-2.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[#111315]/50 md:grid">
          <span className="col-span-3">Category</span>
          <span className="col-span-3">Comparable app</span>
          <span className="col-span-3">Typical pricing</span>
          <span className="col-span-3 text-right">Maloxie (Launch)</span>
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
                {formatPrice(item.annualCost)}/yr ({item.monthlyNote})
                {item.lifetimeNote ? ` · ${item.lifetimeNote}` : ''}
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums md:col-span-3 md:text-right">
                {formatPrice(item.maloxiePrice)} once (${FORGE_PER_APP_PRICE} in Forge)
              </span>
            </div>
          ))}

          <div className="grid grid-cols-1 gap-1.5 pt-4 text-sm md:grid-cols-12 md:items-center md:gap-4">
            <span className="font-display text-base font-semibold text-[#111315] md:col-span-3">
              All 5 combined
            </span>
            <span className="text-[#111315]/68 md:col-span-3">5 separate subscriptions</span>
            <span className="font-mono text-sm font-semibold text-rose-700 tabular-nums md:col-span-3">
              {formatPrice(ALL_FIVE_ANNUAL_TOTAL)}/yr · {formatPrice(ALL_FIVE_ANNUAL_TOTAL * 2)} / 2 yrs
            </span>
            <span className="font-mono text-sm font-semibold text-emerald-700 tabular-nums md:col-span-3 md:text-right">
              $30 once in Forge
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
