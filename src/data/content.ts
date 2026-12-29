export type ProductCategory = 'all' | 'routine' | 'fitness' | 'focus' | 'suite';

export interface ProductMediaItem {
  id: string;
  label: string;
  caption: string;
  type: 'image' | 'video';
  src: string;
  poster?: string;
  aspect: 'wide' | 'portrait';
  title?: string;
  description?: string;
  details?: { heading: string; text: string }[];
}

export interface ProductTheme {
  primary: string;
  hover: string;
  softBg: string;
  border: string;
  onPrimary: string;
}

export interface MaloxieProduct {
  id: string;
  name: string;
  shortName: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  summary: string;
  description: string;
  icon: string;
  accentHex: string;
  theme: ProductTheme;
  features: string[];
  highlights: { label: string; value: string }[];
  price: number;
  originalPrice: number;
  priceLabel: string;
  priceNote: string;
  isFlagship?: boolean;
  previewImage?: string;
  media?: ProductMediaItem[];
  languages?: string[];
  gumroadUrl?: string;
}

export interface SubscriptionPlan {
  id: 'sub-apps' | 'sub-all';
  name: string;
  shortName: string;
  badge: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice: number;
  priceLabel: string;
  billingSuffix: string;
  priceNote: string;
  includesForge: boolean;
  isFeatured?: boolean;
  icon: string;
  features: string[];
  gumroadUrl?: string;
}

export const SUPPORT_EMAIL = 'maloxieforge@gmail.com';
export const SALE_DISCOUNT_PERCENT = 50;
export const SALE_LABEL = 'Launch Sale · 50% Off';

function getMonthlySaleExpiry(referenceDate: Date = new Date()): {
  shortDate: string;
  fullDate: string;
  shortLabel: string;
  fullLabel: string;
} {
  const endOfMonth = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth() + 1,
    0
  );
  const shortDate = endOfMonth.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const fullDate = endOfMonth.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const isFinalDay =
    referenceDate.getFullYear() === endOfMonth.getFullYear() &&
    referenceDate.getMonth() === endOfMonth.getMonth() &&
    referenceDate.getDate() === endOfMonth.getDate();

  return {
    shortDate,
    fullDate,
    shortLabel: isFinalDay ? `Ends tonight · ${shortDate}` : `Ends ${shortDate}`,
    fullLabel: isFinalDay ? `Ends tonight (${fullDate})` : `Ends ${fullDate}`,
  };
}

const MONTHLY_SALE_EXPIRY = getMonthlySaleExpiry();
export const SALE_EXPIRES_SHORT_DATE = MONTHLY_SALE_EXPIRY.shortDate;
export const SALE_EXPIRES_SHORT = MONTHLY_SALE_EXPIRY.shortLabel;
export const SALE_EXPIRES_LABEL = MONTHLY_SALE_EXPIRY.fullLabel;

export function getDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getSavings(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return originalPrice - price;
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function readEnvUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function buildGumroadCheckoutUrl(rawUrl?: string, email?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  // Strictly enforce HTTPS and official Gumroad hostnames only.
  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  if (host !== 'gumroad.com' && !host.endsWith('.gumroad.com')) return null;

  parsed.searchParams.set('wanted', 'true');

  if (typeof email === 'string') {
    const cleanEmail = email.trim();
    if (cleanEmail.includes('@') && cleanEmail.length <= 254) {
      parsed.searchParams.set('email', cleanEmail);
    }
  }

  return parsed.toString();
}

export function buildOrderInquiryMailto(itemNames: string[], email?: string): string {
  const list = itemNames.length > 0 ? itemNames.join(', ') : 'Maloxie app';
  const subject = encodeURIComponent(`Order inquiry: ${list}`);
  const lines = [
    'Hi Maloxie team,',
    '',
    `I would like to purchase: ${list}.`,
    ...(email ? [`Account email: ${email.trim()}`] : []),
    '',
    'Please share the live Gumroad checkout link.',
  ];
  const body = encodeURIComponent(lines.join('\n'));
  return `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
}

export const VIDEO_HD_SRC = '/assets/aistudio/maloxie_intro_1080p.mp4';
export const VIDEO_SRC = '/assets/aistudio/2eee1475-83c0-4368-926e-ce9cf09ca8c2_47aef5f8.mov';
export const VIDEO_POSTER_SRC = '/assets/aistudio/maloxie_bg_poster_1080p.jpg';
export const VIDEO_FINAL_FRAME_SRC = '/assets/aistudio/maloxie_final_frame.jpg';

export const PRODUCT_FILTERS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'All 6' },
  { id: 'routine', label: 'Daily Routine' },
  { id: 'fitness', label: 'Fitness & Nutrition' },
  { id: 'focus', label: 'Focus' },
];

export const MALOXIE_PRODUCTS: MaloxieProduct[] = [
  {
    id: 'forge',
    name: 'Maloxie Forge',
    shortName: 'Forge',
    category: 'suite',
    categoryLabel: 'All-in-One Suite',
    tagline: 'All five Maloxie apps united in one focused workspace.',
    summary:
      'Combine habit tracking, body progress, study planning, meal planning, and workouts under a single daily timeline—without switching apps.',
    description:
      'Maloxie Forge brings the entire Maloxie lineup together into one calm, connected app. Your morning habits inform your training plan, meals align automatically with workout days, study blocks stay protected on your schedule, and body progress sits alongside your consistency streaks.',
    icon: '/assets/icons/maloxie-forge.png',
    accentHex: '#141916',
    theme: {
      primary: '#141916',
      hover: '#242e28',
      softBg: '#ebedea',
      border: '#cfd4ce',
      onPrimary: '#f8f9f7',
    },
    isFlagship: true,
    price: 30,
    originalPrice: 60,
    priceLabel: 'One-time',
    priceNote: 'Includes all 5 apps & future updates',
    features: [
      'Includes Habit Tracker, Body Progress, Study Planner, Meal Planner, and Workout',
      'One unified daily dashboard linking habits, meals, sessions, and study blocks',
      'Cross-app progress history showing how routine, nutrition, and training compound',
      'Single account, consistent design language, and unified offline-ready sync',
    ],
    highlights: [
      { label: 'Apps included', value: '5 in 1' },
      { label: 'Workspace', value: 'Unified' },
      { label: 'Tracking', value: 'Connected' },
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_FORGE_URL) ??
      'https://mullerman4.gumroad.com/l/tuoodht',
  },
  {
    id: 'habit',
    name: 'Maloxie Habit Tracker',
    shortName: 'Habit',
    category: 'routine',
    categoryLabel: 'Daily Routine',
    tagline: 'Build daily habits that actually stick.',
    summary:
      'Track daily or weekly goals with freeze tokens, a 16-week heatmap, monthly calendar, focus timer, reminders, and the built-in Maloxie Coach.',
    description:
      'Maloxie Habit Tracker turns consistency into a daily ritual. Create 1–7 day/week goals organized by category and custom tags, shield streaks on rest days with Freeze Tokens, monitor progress across 16-week and monthly calendars, and ask Maloxie Coach for guidance grounded directly in your live history.',
    icon: '/assets/icons/maloxie-habit.png',
    accentHex: '#5b37c4',
    theme: {
      primary: '#5b37c4',
      hover: '#4c2ba8',
      softBg: '#f4f1fc',
      border: '#d6cbed',
      onPrimary: '#ffffff',
    },
    price: 14,
    originalPrice: 28,
    priceLabel: 'One-time',
    priceNote: 'Personal license · Sync & Coach included',
    previewImage: '/assets/showcase/habit/habit-heatmap-16w.jpg',
    languages: ['English', 'Español', 'Português', 'Italiano', '日本語', 'Français'],
    media: [
      {
        id: 'habit-cards',
        label: 'Daily habits',
        caption: 'Habit cards with Freeze Tokens, built-in Focus Timer, reminders, custom tags, and daily logs.',
        type: 'image',
        src: '/assets/showcase/habit/habit-cards.jpg',
        aspect: 'wide',
        title: 'Every habit control lives directly on the card',
        description:
          'Organize routines like Morning meditation, Deep work block, and Evening journal under flexible Daily or weekly (e.g. 5x/wk) targets with one-tap check-ins, filters, and search across categories and tags.',
        details: [
          {
            heading: 'Streak Freeze Tokens & reminders',
            text: 'Shield active streaks on planned rest days with Freeze Tokens, launch the built-in Focus Timer, or enable background push alerts with Test alert.',
          },
          {
            heading: 'Custom tags & live search',
            text: 'Filter quickly by Mindfulness, Focus, Fitness, or Reflection—or tag habits like #morning, #deep-work, #calm, and #clarity.',
          },
          {
            heading: 'Inline daily log notes',
            text: 'Record quick reflections right underneath each habit card (like “10 min breath focus before coffee”) to remember what worked.',
          },
        ],
      },
      {
        id: 'habit-heatmap',
        label: '16-week view',
        caption: 'Long-term consistency heatmap tracking active days and check-in intensity across months.',
        type: 'image',
        src: '/assets/showcase/habit/habit-heatmap-16w.jpg',
        aspect: 'wide',
        title: 'See sixteen weeks of real consistency at a glance',
        description:
          'Step back from individual days to view your full Sep–Dec rhythm in a luminous violet intensity grid. Brighter tiles mark heavier completion days while subtle borders highlight the exact date you select.',
        details: [
          {
            heading: 'Cumulative totals in the header',
            text: 'Track total check-ins and active days immediately—here displaying 276 check-ins across 95 active days.',
          },
          {
            heading: 'Filter by all habits or a single one',
            text: 'Switch the dropdown between All habits and any individual routine to spot where consistency climbs or dips.',
          },
          {
            heading: 'Instant date inspection',
            text: 'Tap any square to inspect exact daily activity in the footer bar alongside the clear Less → More color legend.',
          },
        ],
      },
      {
        id: 'habit-calendar',
        label: 'Monthly calendar',
        caption: 'Month-by-month breakdown showing exact daily completion ratios such as 3/4 and 4/4.',
        type: 'image',
        src: '/assets/showcase/habit/habit-calendar-month.jpg',
        aspect: 'wide',
        title: 'Exact daily completion ratios, month by month',
        description:
          'Toggle effortlessly from 16 weeks into Month view to inspect December 2026 day by day. Each tile surfaces the exact ratio of habits finished so you know how close every day came to 100%.',
        details: [
          {
            heading: 'Clear daily ratios (3/4, 2/4, 4/4)',
            text: 'Full-completion days glow brightest so strong weeks stand out immediately without opening extra analytics reports.',
          },
          {
            heading: 'Fast month navigation',
            text: 'Step forward or backward across months with crisp chevron buttons while keeping your active habit filter locked in.',
          },
          {
            heading: 'Focused date selection',
            text: 'Highlighted day borders pair with the bottom status readout to confirm logged activity or spot quiet days to revisit.',
          },
        ],
      },
      {
        id: 'habit-activity-orb',
        label: '7-day & orb',
        caption: 'Per-habit 7-day consistency bars paired with the luminous Maloxie Coach crystal orb.',
        type: 'image',
        src: '/assets/showcase/habit/habit-activity-orb.jpg',
        aspect: 'wide',
        title: 'Per-habit 7-day bars beside your personal coach orb',
        description:
          'Review each habit side by side—Morning meditation (0/7 Daily), Deep work block (0/5 5x/wk), Evening journal (0/7 Daily), and Move / train (0/4 4x/wk)—right above the interactive Maloxie Coach crystal orb.',
        details: [
          {
            heading: 'Color-coded habit cards',
            text: 'Distinct dot accents (violet, emerald, rose, amber) make each habit’s weekly percentage and streak readable in half a second.',
          },
          {
            heading: 'Sunday-to-Today breakdown',
            text: 'Seven vertical bars per routine track the entire past week leading into Today so missed gaps never hide inside averages.',
          },
          {
            heading: 'One-tap entry to Maloxie Coach',
            text: 'Tap the glowing orb directly beneath your cards to ask questions about streaks, blockers, or what deserves focus next.',
          },
        ],
      },
      {
        id: 'habit-coach',
        label: 'Habit coach',
        caption: 'Maloxie Habit Coach delivers live weekly snapshots and one-tap coaching prompts.',
        type: 'image',
        src: '/assets/showcase/habit/habit-coach.jpg',
        aspect: 'wide',
        title: 'Live habit coaching grounded in your actual history',
        description:
          'Open the frosted Maloxie Habit Coach drawer for an instant breakdown of your weekly completion rate, strongest streak, routines needing attention, and category totals—plus plain-language next steps.',
        details: [
          {
            heading: 'Structured weekly snapshot',
            text: 'Automatically summarizes total check-ins, Today’s progress, strongest streak, and per-category scores across Mindfulness, Focus, Fitness, and Reflection.',
          },
          {
            heading: 'Four one-tap coaching prompts',
            text: 'Start instantly with “Review my week”, “Protect my streaks”, “Where am I slipping?”, or “What to focus on today?”.',
          },
          {
            heading: 'Open chat & quick reset',
            text: 'Type any custom question in the frosted input bar or use the top reset button to start a fresh coaching check-in anytime.',
          },
        ],
      },
      {
        id: 'habit-languages',
        label: '6 languages',
        caption: 'Built-in 6-language switcher supporting English, Spanish, Portuguese, Italian, Japanese, and French.',
        type: 'image',
        src: '/assets/showcase/habit/habit-languages.jpg',
        aspect: 'wide',
        title: 'Designed for daily routines in six languages',
        description:
          'Switch the entire interface instantaneously from the header menu without losing your place or resetting your habits—making Maloxie Habit Tracker approachable across regions and bilingual routines.',
        details: [
          {
            heading: 'Instant live language switching',
            text: 'Choose between English (EN), Español (ES), Português (PT), Italiano (IT), 日本語 (JA), and Français (FR) with a single tap.',
          },
          {
            heading: 'Consistent typography in every script',
            text: 'Clean spacing and high-contrast frosted glass panels stay crisp across Latin accents and Japanese characters alike.',
          },
          {
            heading: 'Frictionless onboarding',
            text: 'Pair your preferred language with Google cloud sync or explore everything immediately inside local browser Demo mode.',
          },
        ],
      },
    ],
    features: [
      'Daily & weekly goals (1–7 days/wk) with categories, custom tags, search, and daily log notes',
      'Streak Freeze Tokens to protect momentum on planned rest days without breaking streaks',
      '16-week heatmap, monthly completion calendar, and 7-day per-habit activity charts',
      'Built-in Focus Timer, daily reminders with background push alerts, and Maloxie Habit Coach',
      'Available in 6 languages with Google cloud sync, local Demo mode, and Home Screen install',
    ],
    highlights: [
      { label: 'Languages', value: '6' },
      { label: 'History', value: '16 weeks' },
      { label: 'In Forge', value: 'Included' },
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_HABIT_URL) ??
      'https://mullerman4.gumroad.com/l/yylmqb',
  },
  {
    id: 'body',
    name: 'Maloxie Body Progress',
    shortName: 'Body',
    category: 'fitness',
    categoryLabel: 'Fitness & Nutrition',
    tagline: 'See real physical change clearly over time.',
    summary:
      'Log measurements, bodyweight trends, and private progress photos in a structured visual timeline.',
    description:
      'Short-term fluctuations hide real momentum. Maloxie Body Progress smooths daily noise into readable trendlines and pairs them with organized check-in measurements and side-by-side photo comparisons.',
    icon: '/assets/icons/maloxie-body.png',
    accentHex: '#1b3b82',
    theme: {
      primary: '#1b3b82',
      hover: '#152e66',
      softBg: '#eef3fb',
      border: '#c3d2ec',
      onPrimary: '#ffffff',
    },
    price: 14,
    originalPrice: 28,
    priceLabel: 'One-time',
    priceNote: 'Personal license · Private photo timeline',
    features: [
      'Smoothed weight trend curves alongside raw daily entries',
      'Custom measurement logs for waist, chest, arms, legs, and more',
      'Private side-by-side progress photo comparisons by date',
      'Syncs seamlessly with workouts and meal logs inside Maloxie Forge',
    ],
    highlights: [
      { label: 'Trends', value: 'Smoothed' },
      { label: 'Photos', value: 'Private' },
      { label: 'In Forge', value: 'Included' },
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_BODY_URL) ??
      'https://mullerman4.gumroad.com/l/hyekdv',
  },
  {
    id: 'study',
    name: 'Maloxie Study Planner',
    shortName: 'Study',
    category: 'focus',
    categoryLabel: 'Focus',
    tagline: 'Plan subjects, deadlines, and deep focus blocks.',
    summary:
      'Organize coursework, revision topics, and timed study sessions with zero clutter around upcoming exams.',
    description:
      'Maloxie Study Planner keeps every module, assignment, and exam window on a clean horizontal horizon. Break heavy syllabi into calm daily blocks and track actual focused hours per subject.',
    icon: '/assets/icons/maloxie-study.png',
    accentHex: '#8a1c30',
    theme: {
      primary: '#8a1c30',
      hover: '#701525',
      softBg: '#faf0f2',
      border: '#e5c1c8',
      onPrimary: '#ffffff',
    },
    price: 14,
    originalPrice: 28,
    priceLabel: 'One-time',
    priceNote: 'Personal license · Unlimited subjects',
    features: [
      'Subject and course organization with upcoming exam countdowns',
      'Structured revision checklists paired with a clean focus timer',
      'Weekly study load balance so deadlines never pile up unannounced',
      'Pairs with daily habits and energy schedules inside Maloxie Forge',
    ],
    highlights: [
      { label: 'Planning', value: 'By subject' },
      { label: 'Sessions', value: 'Timed focus' },
      { label: 'In Forge', value: 'Included' },
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_STUDY_URL) ??
      'https://mullerman4.gumroad.com/l/iurxyz',
  },
  {
    id: 'meal',
    name: 'Maloxie Meal Planner',
    shortName: 'Meal',
    category: 'fitness',
    categoryLabel: 'Fitness & Nutrition',
    tagline: 'Weekly meals and nutrition without endless logging.',
    summary:
      'Map out repeatable breakfasts, lunches, and dinners with clean macro visibility and instant grocery lists.',
    description:
      'Eating well gets easier when decisions happen once a week instead of three times a day. Maloxie Meal Planner helps you save favorite meals, assemble balanced weekly plans, and auto-generate concise shopping lists.',
    icon: '/assets/icons/maloxie-meal.png',
    accentHex: '#7a4b2a',
    theme: {
      primary: '#7a4b2a',
      hover: '#613b20',
      softBg: '#f8f2ec',
      border: '#e2ccb9',
      onPrimary: '#ffffff',
    },
    price: 14,
    originalPrice: 28,
    priceLabel: 'One-time',
    priceNote: 'Personal license · Macros & grocery lists',
    previewImage: '/assets/showcase/meal/meal-overview.jpg',
    media: [
      {
        id: 'meal-recipes-tour',
        label: 'Recipe tour',
        caption: 'Curved Recipe Showcase flowing directly into the 18-recipe visual masonry gallery.',
        type: 'video',
        src: '/assets/showcase/meal/meal-recipes-tour.mp4',
        poster: '/assets/showcase/meal/meal-recipes-poster.jpg',
        aspect: 'wide',
        title: 'A visual recipe library designed to actually cook from',
        description:
          'Browse straight from the curved Recipe Showcase carousel into all 18 plated dishes in Masonry or Grid layout—every card surfaces cuisine style, calories, protein, and total cook time.',
        details: [
          {
            heading: 'Curved spotlight into masonry browse',
            text: 'Opens on the featured Miso-Glazed Salmon Rice Bowl before gliding smoothly down through skillet dinners, overnight oats, dal, tacos, and noodle bowls.',
          },
          {
            heading: 'Masonry or Grid toggle',
            text: 'Switch effortlessly between editorial photography stacks and compact side-by-side browsing without leaving the recipe feed.',
          },
          {
            heading: 'Instant nutrition readability',
            text: 'Calories, protein grams, and prep/cook durations stay legible right on each dish card so deciding tonight’s meal takes seconds.',
          },
        ],
      },
      {
        id: 'meal-welcome',
        label: 'Welcome',
        caption: 'Warm espresso studio opening with the sculpted liquid-chrome M emblem.',
        type: 'image',
        src: '/assets/showcase/meal/meal-welcome.jpg',
        aspect: 'wide',
        title: 'Plan meals that actually stick',
        description:
          'Maloxie Meal Planner opens inside a calm kitchen & nutrition studio with a liquid-chrome M emblem, language selector, Google cloud sync, and instant local Demo access.',
        details: [
          {
            heading: 'Sync across devices or try Demo',
            text: 'Sign in with Google to sync menus, imported recipes, grocery lists, and macro targets—or tap Use Demo to save locally first.',
          },
          {
            heading: 'Direct support access',
            text: 'Built-in contact link and one-tap copy button for maloxieforge@gmail.com sit cleanly on the opening screen.',
          },
          {
            heading: 'Keyboard & touch ready',
            text: 'Tap the emblem to replay the motion reveal or press Enter to launch directly into the interactive planner.',
          },
        ],
      },
      {
        id: 'meal-overview',
        label: 'Calendar home',
        caption: 'Multi-week planning header with weekly budget readout and starter workspace.',
        type: 'image',
        src: '/assets/showcase/meal/meal-overview.jpg',
        aspect: 'wide',
        title: 'Every planning tool aligned in one calm workspace',
        description:
          'Jump cleanly between Meal Calendar, Recipe Library, Grocery List, Nutrition & Targets, and Prep Guide while live counters track planned meals, average daily kcal, and your weekly budget cap.',
        details: [
          {
            heading: 'Multi-week horizon control',
            text: 'Switch between Week 1 (Dec 21–27) and Week 2 (Dec 28–Jan 3), adjust how many weeks ahead to plan, or toggle Week Detail vs. All Weeks.',
          },
          {
            heading: 'Live budget & macro header',
            text: 'The top summary card keeps planned meals, avg kcal/day, and $0 / $120 weekly budget visible from every tab.',
          },
          {
            heading: 'Blank canvas or starter template',
            text: 'Start fresh with + Add First Meal or browse pre-built starter plans without deleting existing schedule notes.',
          },
        ],
      },
      {
        id: 'meal-calendar',
        label: '7-day board',
        caption: 'Full Mon–Sun weekly board with Breakfast, Lunch, Dinner, Snacks, and daily prep notes.',
        type: 'image',
        src: '/assets/showcase/meal/meal-calendar.jpg',
        aspect: 'wide',
        title: 'A full seven-day board built for real weeks',
        description:
          'See Monday through Sunday side by side with dedicated Breakfast, Lunch, Dinner, and Snacks slots, live P/C/F macro progress bars, daily calorie totals, and a prep note field underneath each day.',
        details: [
          {
            heading: 'Per-day macro tracking',
            text: 'Each day column tallies kcal, protein, carbs, and fat automatically as you assign or drag meals into open slots.',
          },
          {
            heading: 'Tap or drag to assign',
            text: 'Click + Assign meal on any slot or drag recipes straight up from the built-in Recipe Drag Tray below the board.',
          },
          {
            heading: 'Daily schedule & prep notes',
            text: 'Leave quick reminders right under any day column—like marinating chicken, thawing salmon, or doubling lunch portions.',
          },
        ],
      },
      {
        id: 'meal-showcase',
        label: 'Recipe focus',
        caption: 'Curved Recipe Showcase spotlighting Miso-Glazed Salmon Rice Bowl with full macros.',
        type: 'image',
        src: '/assets/showcase/meal/meal-showcase.jpg',
        aspect: 'wide',
        title: 'Full dish detail inside a sculptural carousel',
        description:
          'Glide across all 18 recipes using arrows, drag, scroll, or direct click to zoom into focus. The detail strip surfaces cuisine, prep/cook split, dietary badges, flavor notes, and exact macros.',
        details: [
          {
            heading: 'Prep & cook time breakdown',
            text: 'Spot fast weeknight meals immediately—here showing Prep 10m / Cook 15m alongside High Protein, Gluten-Free, and Dairy-Free tags.',
          },
          {
            heading: 'Complete macro readout',
            text: 'Each spotlighted recipe displays exact calories (610 kcal), protein (42g P), carbs (48g C), and fat (26g F) right beside the tasting note.',
          },
          {
            heading: 'One-tap favorite & open',
            text: 'Heart favorites directly from the showcase header or hit View Recipe to read the full ingredient list and cooking steps.',
          },
        ],
      },
      {
        id: 'meal-drag-tray',
        label: 'Drag tray',
        caption: 'Docked Recipe Drag Tray with All, Favorites, and ≤ 20m quick filters.',
        type: 'image',
        src: '/assets/showcase/meal/meal-drag-tray.jpg',
        aspect: 'wide',
        title: 'Build an entire week in under two minutes',
        description:
          'Keep every recipe docked right beneath your weekly calendar inside a fast, compact drag tray. Filter by All, Favorites, or ≤ 20m quick meals and drop cards straight onto any day.',
        details: [
          {
            heading: 'Fast weeknight filtering',
            text: 'Isolate meals under 20 minutes or pull straight from your hearted favorites—like Miso-Glazed Salmon, Lemon Chicken Skillet, or Overnight Oats.',
          },
          {
            heading: 'Scannable nutrition rows',
            text: 'Every draggable row displays title, kcal, protein grams, and cook duration so you can balance macros while planning.',
          },
          {
            heading: 'Zero modal fatigue',
            text: 'Drag handles let you slot Breakfast, Lunch, Dinner, and Snacks rapidly across the whole week without repeated pop-ups.',
          },
        ],
      },
      {
        id: 'meal-templates',
        label: 'Templates',
        caption: 'One-tap Weekly Meal Templates scored against your calorie and protein target.',
        type: 'image',
        src: '/assets/showcase/meal/meal-templates.jpg',
        aspect: 'wide',
        title: 'Apply a goal-matched week in a single click',
        description:
          'Choose between a custom-built Daily Estimate Match or curated weekly templates—each scored with goal match %, estimated daily calories, protein average, and projected weekly grocery cost.',
        details: [
          {
            heading: 'Goal match scoring',
            text: 'Compare High Protein Performance (96% goal match, ~$112/wk), Balanced Maintenance (93%, ~$118/wk), Family Batch & Leftovers, and 20-Minute Weeknights.',
          },
          {
            heading: 'Apply to one week or all weeks',
            text: 'Target only Week 1 or fill every planned week at once with clear visual confirmation before replacing open slots.',
          },
          {
            heading: 'Save your own favorites',
            text: 'Name any week you build and store it as a reusable custom template right inside the bottom save bar.',
          },
        ],
      },
      {
        id: 'meal-import',
        label: 'Import recipe',
        caption: 'Three-step web recipe importer turning pasted text into structured recipe cards.',
        type: 'image',
        src: '/assets/showcase/meal/meal-import.jpg',
        aspect: 'wide',
        title: 'Turn any pasted recipe into a structured card',
        description:
          'Copy recipe text from any website, paste it into the extractor box, and tap Extract Recipe to auto-fill title, cuisine, description, meal slots, prep/cook times, and difficulty.',
        details: [
          {
            heading: 'Guided three-step import',
            text: 'Clear numbered steps walk you from copying text to pasting and auto-filling—plus Try Sample Recipe to test it immediately.',
          },
          {
            heading: 'Editable structured fields',
            text: 'Fine-tune meal title, cuisine style, short description, Breakfast/Lunch/Dinner/Snacks tags, prep minutes, cook minutes, and difficulty before saving.',
          },
          {
            heading: 'Ready for groceries & macros',
            text: 'Imported recipes behave just like built-in dishes across your calendar, Drag Tray, and consolidated grocery list.',
          },
        ],
      },
      {
        id: 'meal-grocery',
        label: 'Grocery list',
        caption: 'Auto-generated grocery list with household scaling, regional pricing, and budget tracking.',
        type: 'image',
        src: '/assets/showcase/meal/meal-grocery.jpg',
        aspect: 'wide',
        title: 'Smart grocery lists built straight from your menu',
        description:
          'Switch scope across This Week, Next 2 Weeks, or All Planned Weeks while quantities scale automatically by household size (1x–4x), local currency, and your store price level.',
        details: [
          {
            heading: 'Regional currency & store pricing',
            text: 'Pick your currency/region (e.g. USD United States), adjust the Store Price Level slider, or tap Edit Local Prices to match your supermarket.',
          },
          {
            heading: 'Live weekly budget card',
            text: 'Compare running total against your adjustable weekly cap ($120/wk), picked item counter, and pantry savings at a glance.',
          },
          {
            heading: 'Sorted aisle filters & extras',
            text: 'Browse Produce, Meat & Fish, Dairy & Eggs, Bakery & Grains, Frozen, Pantry, and Spices & Oils—or add standalone extra items inline.',
          },
        ],
      },
      {
        id: 'meal-nutrition',
        label: 'TDEE & macros',
        caption: 'Built-in BMR and TDEE estimator calculating personalized calorie and macro goals.',
        type: 'image',
        src: '/assets/showcase/meal/meal-nutrition.jpg',
        aspect: 'wide',
        title: 'Dial in calories and macros without leaving the app',
        description:
          'Toggle between Macro Studio and the built-in TDEE Estimator. Enter biological sex, age, height, weight, weekly activity level, and body composition goal to generate instant daily targets.',
        details: [
          {
            heading: 'Four composition presets',
            text: 'Switch seamlessly between Fat Loss (-20%), Mild Deficit (-10%), Maintain (0%), and Lean Gain (+12%) with live metric unit switching.',
          },
          {
            heading: 'Transparent BMR & maintenance math',
            text: 'Displays BMR (1,432 kcal), Maintenance (2,220 kcal), and recommended target (2,230 kcal) split cleanly into Protein, Carbs, and Fat.',
          },
          {
            heading: 'One-tap apply to planner',
            text: 'Hit Apply Calculated Plan to push updated targets straight into your weekly templates, calendar bars, and nutrition header.',
          },
        ],
      },
      {
        id: 'meal-prep',
        label: 'Prep & timers',
        caption: 'Dedicated kitchen timers, prep reminders, and Apple/Google Calendar (.ICS) export.',
        type: 'image',
        src: '/assets/showcase/meal/meal-prep.jpg',
        aspect: 'wide',
        title: 'Stay on schedule when it is time to actually cook',
        description:
          'Pair Sunday batch prep with built-in Kitchen Timers (+5m, +15m, +25m, +45m or custom label) and configurable daily reminders covering morning check-ins, lunch, dinner, and batch sessions.',
        details: [
          {
            heading: 'Labeled kitchen timers',
            text: 'Start multiple quick countdowns directly—like Rice (15 min)—with one-tap preset chips for effortless stovetop timing.',
          },
          {
            heading: 'Four structured routine alerts',
            text: 'Toggle Morning Meal Check-in (8:00 AM), Midday Nutrition (12:30 PM), Dinner & Overnight Prep (5:30 PM), and Sunday Batch Prep (10:00 AM).',
          },
          {
            heading: 'Export .ICS calendar alerts',
            text: 'Send active reminders and Sunday prep blocks directly to Apple or Google Calendar for reliable lock-screen notifications.',
          },
        ],
      },
      {
        id: 'meal-ai',
        label: 'Maloxie AI',
        caption: 'Built-in Maloxie AI drawer with glowing orb reading your live Week 1 menu.',
        type: 'image',
        src: '/assets/showcase/meal/meal-ai.jpg',
        aspect: 'wide',
        title: 'A built-in meal assistant reading your live week',
        description:
          'Open the frosted Maloxie AI drawer from any tab to review scheduled meals, average calories, and weekly spend—then critique your plan, boost protein, or fill empty slots instantly.',
        details: [
          {
            heading: 'Live planner context',
            text: 'Automatically reads your active week (meals planned, avg kcal/day, and estimated spend) so feedback matches what is actually on your board.',
          },
          {
            heading: 'Quick starter prompts',
            text: 'Tap “Review my week”, “Create a high-protein week”, or “Fill my empty slots”—or type your own calorie, budget, or dietary goal.',
          },
          {
            heading: 'Offline-ready & cloud synced',
            text: 'Works offline for core planning and nutrition analysis while keeping conversations tied neatly to your cloud account.',
          },
        ],
      },
    ],
    features: [
      '18 photographed built-in recipes with curved Showcase carousel, Masonry/Grid views, and Drag Tray',
      'Full 7-day multi-week meal board with per-day kcal, P/C/F macro bars, and prep notes',
      'Goal-matched Weekly Meal Templates and 3-step copy/paste web recipe importer',
      'Auto-generated grocery lists with 1x–4x household scaling, regional currencies, and store price slider',
      'Built-in TDEE & Macro Studio, labeled Kitchen Timers, .ICS reminders, and Maloxie AI assistant',
    ],
    highlights: [
      { label: 'Recipes', value: '18 + Import' },
      { label: 'Groceries', value: 'Auto-scaled' },
      { label: 'In Forge', value: 'Included' },
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_MEAL_URL) ??
      'https://mullerman4.gumroad.com/l/anflim',
  },
  {
    id: 'workout',
    name: 'Maloxie Workout Log',
    shortName: 'Workout',
    category: 'fitness',
    categoryLabel: 'Fitness & Nutrition',
    tagline: 'Fast, disciplined logging for every training session.',
    summary:
      'Build training splits, log sets and reps cleanly, and track progressive overload from session to session.',
    description:
      'Maloxie Workout Log is designed to stay out of the way between sets. Create custom routines, see last session numbers immediately, time rests cleanly, and review strength progression without bloated social feeds.',
    icon: '/assets/icons/maloxie-workout.png',
    accentHex: '#b8440e',
    theme: {
      primary: '#b8440e',
      hover: '#99370a',
      softBg: '#fdf2ec',
      border: '#efc9b4',
      onPrimary: '#ffffff',
    },
    price: 14,
    originalPrice: 28,
    priceLabel: 'One-time',
    priceNote: 'Personal license · Unlimited splits & PRs',
    features: [
      'Custom training splits with instant previous-session reference numbers',
      'Clean set, rep, weight, and rest timer logging built for gym use',
      'Automatic personal record detection and volume progression charts',
      'Feeds directly into Body Progress and Meal Planner inside Maloxie Forge',
    ],
    highlights: [
      { label: 'Logging', value: 'Fast sets' },
      { label: 'Progress', value: 'Strength PRs' },
      { label: 'In Forge', value: 'Included' },
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_WORKOUT_URL) ??
      'https://mullerman4.gumroad.com/l/zcckzg',
  },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'sub-apps',
    name: 'All 5 Apps Monthly',
    shortName: '5 Apps Plan',
    badge: 'Standalone bundle · Monthly',
    tagline: 'All five standalone Maloxie apps on one monthly plan.',
    description:
      'Get full access to Habit Tracker, Study Planner, Meal Planner, Workout Log, and Body Progress for one simple monthly fee—without Maloxie Forge.',
    price: 13,
    originalPrice: 26,
    priceLabel: 'Monthly',
    billingSuffix: '/mo',
    priceNote: 'Cancel anytime · Excludes Maloxie Forge',
    includesForge: false,
    icon: '/assets/icons/maloxie-habit.png',
    features: [
      'Includes Habit Tracker, Study Planner, Meal Planner, Workout Log, and Body Progress',
      'Flexible month-to-month billing with instant access across all 5 standalone apps',
      'Ongoing improvements, sync features, and updates while subscribed',
      'Does not include Maloxie Forge unified workspace',
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_SUB_APPS_URL) ??
      'https://mullerman4.gumroad.com/l/nigvod',
  },
  {
    id: 'sub-all',
    name: 'All-Access Monthly',
    shortName: 'All-Access',
    badge: 'Complete suite · Monthly',
    tagline: 'Every Maloxie app plus Maloxie Forge in one membership.',
    description:
      'Unlock the entire Maloxie lineup—all five standalone apps together with the unified Maloxie Forge flagship workspace—billed monthly.',
    price: 20,
    originalPrice: 40,
    priceLabel: 'Monthly',
    billingSuffix: '/mo',
    priceNote: 'Cancel anytime · Includes Maloxie Forge',
    includesForge: true,
    isFeatured: true,
    icon: '/assets/icons/maloxie-forge.png',
    features: [
      'Everything in All 5 Apps Monthly (Habit, Study, Meal, Workout Log, Body Progress)',
      'Full access to Maloxie Forge unified 5-in-1 workspace',
      'Cross-app history linking habits, nutrition, training, and study blocks',
      'Cancel or switch anytime from your Maloxie account',
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_SUB_ALL_URL) ??
      'https://mullerman4.gumroad.com/l/ggelx',
  },
];

export const FORGE_PRODUCT = MALOXIE_PRODUCTS.find((p) => p.id === 'forge')!;
export const HABIT_PRODUCT = MALOXIE_PRODUCTS.find((p) => p.id === 'habit')!;
export const MEAL_PRODUCT = MALOXIE_PRODUCTS.find((p) => p.id === 'meal')!;
export const STANDALONE_PRODUCTS = MALOXIE_PRODUCTS.filter((p) => !p.isFlagship);
export const STANDALONE_TOTAL_VALUE = STANDALONE_PRODUCTS.reduce((sum, p) => sum + p.price, 0);
export const STANDALONE_ORIGINAL_TOTAL = STANDALONE_PRODUCTS.reduce(
  (sum, p) => sum + p.originalPrice,
  0
);
export const FORGE_SAVINGS = Math.max(0, STANDALONE_TOTAL_VALUE - FORGE_PRODUCT.price);
export const FORGE_ORIGINAL_SAVINGS = Math.max(
  0,
  STANDALONE_ORIGINAL_TOTAL - FORGE_PRODUCT.price
);
export const FORGE_BUNDLE_DISCOUNT_PERCENT = getDiscountPercent(
  FORGE_PRODUCT.price,
  STANDALONE_ORIGINAL_TOTAL
);
export const FORGE_PER_APP_PRICE = Math.round(FORGE_PRODUCT.price / STANDALONE_PRODUCTS.length);

const MIN_STANDALONE_PRICE = Math.min(...STANDALONE_PRODUCTS.map((p) => p.price));
const MIN_STANDALONE_ORIGINAL_PRICE = Math.min(
  ...STANDALONE_PRODUCTS.map((p) => p.originalPrice)
);

export const COMPARISON_POINTS = [
  {
    index: '01',
    title: 'Browse freely, sign in at checkout',
    summary:
      'Explore every app, walkthrough, and feature before creating an account. You only sign in when you are ready to buy or subscribe.',
  },
  {
    index: '02',
    title: `50% off launch sale—ends ${SALE_EXPIRES_SHORT_DATE}`,
    summary: `Own any single app for ${formatPrice(MIN_STANDALONE_PRICE)} (was ${formatPrice(MIN_STANDALONE_ORIGINAL_PRICE)}), unlock Maloxie Forge for ${formatPrice(FORGE_PRODUCT.price)} (was ${formatPrice(FORGE_PRODUCT.originalPrice)} · ${formatPrice(STANDALONE_ORIGINAL_TOTAL)} regular value), or subscribe at $13/mo (was $26) or $20/mo (was $40). Offer ${SALE_EXPIRES_LABEL.replace(/^Ends/, 'ends')}.`,
  },
  {
    index: '03',
    title: 'Secure checkout via Gumroad',
    summary:
      'Every purchase and monthly plan checks out directly on Gumroad—so no card details are ever entered or stored on this site.',
  },
];
