import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { AnimatedContent } from './AnimatedContent';
import { StarBorder } from './StarBorder';
import {
  FORGE_ORIGINAL_SAVINGS,
  FORGE_PRODUCT,
  MALOXIE_PRODUCTS,
  STANDALONE_ORIGINAL_TOTAL,
  SUBSCRIPTION_PLANS,
  formatPrice,
  getDiscountPercent,
  type MaloxieProduct,
} from '../data/content';
import { productIdToAuraTone } from '../lib/luminousPress';

type GoalOptionId =
  | 'habit'
  | 'body'
  | 'study'
  | 'meal'
  | 'workout'
  | 'multiple';

type BillingPrefId = 'onetime' | 'monthly';

interface QuizOption<T extends string> {
  id: T;
  label: string;
  detail: string;
  icon?: string;
}

const GOAL_OPTIONS: QuizOption<GoalOptionId>[] = [
  {
    id: 'habit',
    label: 'Daily habits & streaks',
    detail: 'Build routines, heatmaps, and consistency',
    icon: MALOXIE_PRODUCTS.find((p) => p.id === 'habit')?.icon,
  },
  {
    id: 'workout',
    label: 'Strength & workouts',
    detail: 'Log sets, volume, and progress charts',
    icon: MALOXIE_PRODUCTS.find((p) => p.id === 'workout')?.icon,
  },
  {
    id: 'meal',
    label: 'Meals & groceries',
    detail: 'Plan menus, macros, and prep lists',
    icon: MALOXIE_PRODUCTS.find((p) => p.id === 'meal')?.icon,
  },
  {
    id: 'study',
    label: 'Studying & deadlines',
    detail: 'Track subjects, exams, and focus blocks',
    icon: MALOXIE_PRODUCTS.find((p) => p.id === 'study')?.icon,
  },
  {
    id: 'body',
    label: 'Body metrics',
    detail: 'Follow weight and measurement trends',
    icon: MALOXIE_PRODUCTS.find((p) => p.id === 'body')?.icon,
  },
  {
    id: 'multiple',
    label: '2 or more goals together',
    detail: 'Want routines, fitness, meals, or study in sync',
    icon: FORGE_PRODUCT.icon,
  },
];

const BILLING_OPTIONS: QuizOption<BillingPrefId>[] = [
  {
    id: 'monthly',
    label: 'Start monthly (Recommended)',
    detail: '$13/mo for 5 apps or $20/mo with Forge · cancel anytime',
  },
  {
    id: 'onetime',
    label: 'Pay once & keep it',
    detail: 'Single Gumroad purchase, no recurring billing',
  },
];

interface PlanQuizSectionProps {
  ownedIds: Set<string>;
  bagIds: string[];
  onBuyNow: (id: string) => void;
  onAddToBag: (id: string) => void;
  onOpenBag: () => void;
  onOpenLibrary: () => void;
  onInspectProduct: (product: MaloxieProduct) => void;
}

export function PlanQuizSection({
  ownedIds,
  bagIds,
  onBuyNow,
  onAddToBag,
  onOpenBag,
  onOpenLibrary,
  onInspectProduct,
}: PlanQuizSectionProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goal, setGoal] = useState<GoalOptionId | null>(null);
  const [billing, setBilling] = useState<BillingPrefId | null>(null);
  const [wantsUnifiedSuite, setWantsUnifiedSuite] = useState<boolean>(true);

  const reset = () => {
    setStep(1);
    setGoal(null);
    setBilling(null);
    setWantsUnifiedSuite(true);
  };

  // Compute recommendation strictly from catalog data & real pricing math.
  const getRecommendation = () => {
    const selectedGoal = goal ?? 'multiple';
    const selectedBilling = billing ?? 'monthly';

    if (selectedBilling === 'monthly') {
      const plan = wantsUnifiedSuite
        ? SUBSCRIPTION_PLANS.find((p) => p.id === 'sub-all')!
        : SUBSCRIPTION_PLANS.find((p) => p.id === 'sub-apps')!;
      return {
        id: plan.id,
        title: plan.name,
        eyebrow: plan.includesForge ? 'Best flexible all-access' : 'Lowest monthly entry',
        price: plan.price,
        originalPrice: plan.originalPrice,
        billingSuffix: plan.billingSuffix,
        icon: plan.icon,
        reason: plan.includesForge
          ? 'Gives you all 5 standalone apps plus the unified Maloxie Forge workspace at $20/mo—cancel anytime.'
          : 'Unlocks all 5 individual apps (Habit, Body, Study, Meal, and Workout) for $13/mo without paying upfront.',
        savingsLine: `Save ${formatPrice(plan.originalPrice - plan.price)}/mo during launch sale`,
        auraTone: plan.includesForge ? 'pearl' : 'prismatic',
        product: undefined as MaloxieProduct | undefined,
      };
    }

    if (selectedGoal === 'multiple') {
      return {
        id: FORGE_PRODUCT.id,
        title: FORGE_PRODUCT.name,
        eyebrow: 'Best one-time value · $6 per app',
        price: FORGE_PRODUCT.price,
        originalPrice: FORGE_PRODUCT.originalPrice,
        billingSuffix: '',
        icon: FORGE_PRODUCT.icon,
        reason:
          'Two standalone apps already cost $28. For just $2 more, Maloxie Forge unlocks all 5 apps in one connected workspace.',
        savingsLine: `Save ${formatPrice(FORGE_ORIGINAL_SAVINGS)} vs ${formatPrice(STANDALONE_ORIGINAL_TOTAL)} separately`,
        auraTone: 'pearl',
        product: FORGE_PRODUCT,
      };
    }

    const single = MALOXIE_PRODUCTS.find((p) => p.id === selectedGoal) ?? FORGE_PRODUCT;
    return {
      id: single.id,
      title: single.name,
      eyebrow: `${single.categoryLabel} · Focused pick`,
      price: single.price,
      originalPrice: single.originalPrice,
      billingSuffix: '',
      icon: single.icon,
      reason: `Start focused with ${single.shortName} alone. If you ever decide to add more apps later, email ${'maloxieforge@gmail.com'} for an upgrade path to Forge.`,
      savingsLine: `Save ${formatPrice(single.originalPrice - single.price)} · one-time license`,
      auraTone: productIdToAuraTone(single.id),
      product: single,
    };
  };

  const rec = step === 3 ? getRecommendation() : null;
  const recOwned = rec ? ownedIds.has(rec.id) : false;
  const recInBag = rec ? bagIds.includes(rec.id) : false;

  return (
    <section
      id="plan-quiz"
      aria-label="Which plan fits me quiz"
      className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-14 sm:px-10 sm:py-20"
    >
      <AnimatedContent
        distance={34}
        duration={0.75}
        auraTone={rec?.auraTone ?? 'pearl'}
        className="rounded-[26px] border border-white/[0.12] p-5 sm:rounded-[28px] sm:p-10 lg:p-12"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.065) 0%, rgba(14,14,17,0.88) 42%, rgba(8,8,10,0.98) 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
        }}
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left Header */}
          <div className="space-y-4 lg:col-span-4">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/50">
              Step {step} of 3 · Quick picker
            </p>
            <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-white sm:text-3xl text-balance">
              Which plan fits me?
            </h2>
            <p className="text-sm leading-relaxed text-white/60">
              Answer two quick questions to see whether a single app, the Maloxie Forge bundle, or monthly access saves you the most.
            </p>

            {/* Minimal progress rail */}
            <div className="flex items-center gap-2 pt-2" aria-hidden="true">
              {[1, 2, 3].map((dot) => (
                <span
                  key={dot}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    dot <= step ? 'w-10 bg-white' : 'w-6 bg-white/18'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right Interactive Steps */}
          <div className="lg:col-span-8">
            {step === 1 && (
              <div className="space-y-5">
                <p className="text-sm font-medium text-white/88">
                  1. What do you want to organize first?
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {GOAL_OPTIONS.map((option) => {
                    const selected = goal === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setGoal(option.id);
                          setStep(2);
                        }}
                        className={`group flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-white/40 bg-white/[0.11]'
                            : 'border-white/[0.10] bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]'
                        }`}
                      >
                        {option.icon && (
                          <img
                            src={option.icon}
                            alt=""
                            aria-hidden="true"
                            className="h-10 w-10 shrink-0 object-contain transition-transform group-hover:scale-105"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-sans text-sm font-medium text-white">
                            {option.label}
                          </p>
                          <p className="text-xs text-white/52">{option.detail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-white/88">
                    2. How do you prefer to pay?
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1 text-xs text-white/55 hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {BILLING_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setBilling(option.id);
                        setWantsUnifiedSuite(goal === 'multiple');
                        setStep(3);
                      }}
                      className="group flex flex-col gap-1.5 rounded-2xl border border-white/[0.11] bg-white/[0.04] p-5 text-left transition-all hover:border-white/30 hover:bg-white/[0.09] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-medium text-white">
                          {option.label}
                        </span>
                        <ArrowRight className="h-4 w-4 text-white/45 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                      </div>
                      <span className="text-xs leading-relaxed text-white/55">
                        {option.detail}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && rec && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-emerald-300">
                    Recommended match · {rec.eyebrow}
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Start over</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-white/[0.16] bg-white/[0.06] p-5 sm:p-7 space-y-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={rec.icon}
                        alt={rec.title}
                        className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]"
                      />
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-display text-2xl font-medium text-white">
                          {rec.title}
                        </h3>
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-emerald-300/90">
                          {rec.savingsLine}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2 tabular-nums shrink-0">
                      <span className="font-mono text-sm line-through text-rose-400/75">
                        {formatPrice(rec.originalPrice)}
                      </span>
                      <span className="font-sans text-3xl font-semibold text-emerald-400">
                        {formatPrice(rec.price)}
                        <span className="text-xs font-normal text-white/50">
                          {rec.billingSuffix}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] font-medium text-emerald-300">
                        {getDiscountPercent(rec.price, rec.originalPrice)}% OFF
                      </span>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-white/68">{rec.reason}</p>

                  {billing === 'monthly' && (
                    <div className="flex flex-wrap items-center gap-3 text-xs text-white/60">
                      <span>Want the unified Maloxie Forge hub included?</span>
                      <button
                        type="button"
                        onClick={() => setWantsUnifiedSuite((prev) => !prev)}
                        className="font-medium text-white underline underline-offset-4 cursor-pointer"
                      >
                        {wantsUnifiedSuite
                          ? 'Switch to 5 Apps ($13/mo)'
                          : 'Include Forge ($20/mo)'}
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {recOwned ? (
                      <button
                        type="button"
                        onClick={onOpenLibrary}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold uppercase tracking-[0.06em] text-[#08080a] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Owned · Open library</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onBuyNow(rec.id)}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold uppercase tracking-[0.06em] text-[#08080a] transition-opacity hover:opacity-90 cursor-pointer"
                        >
                          <span>
                            Get {rec.product ? rec.product.shortName : 'plan'} · {formatPrice(rec.price)}
                            {rec.billingSuffix}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                        <StarBorder
                          type="button"
                          onClick={() => (recInBag ? onOpenBag() : onAddToBag(rec.id))}
                          color="rgba(255,255,255,0.9)"
                          speed="5.5s"
                          thickness={1}
                          innerClassName="min-h-[44px] px-4 text-xs font-medium"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>{recInBag ? 'View in bag' : 'Add to bag'}</span>
                        </StarBorder>
                      </>
                    )}

                    {rec.product && (
                      <button
                        type="button"
                        onClick={() => onInspectProduct(rec.product!)}
                        className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-medium text-white/68 underline underline-offset-8 decoration-white/25 transition-colors hover:text-white cursor-pointer"
                      >
                        <span>View details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </AnimatedContent>
    </section>
  );
}
