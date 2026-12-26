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
  priceLabel: string;
  priceNote: string;
  isFlagship?: boolean;
  previewImage?: string;
  media?: ProductMediaItem[];
  languages?: string[];
}

export const SUPPORT_EMAIL = 'maloxieforge@gmail.com';

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export const VIDEO_HD_SRC = '/assets/aistudio/maloxie_intro_1080p.mp4';
export const VIDEO_SRC = '/assets/aistudio/2eee1475-83c0-4368-926e-ce9cf09ca8c2_47aef5f8.mov';
export const VIDEO_POSTER_SRC = '/assets/aistudio/maloxie_bg_poster_1080p.jpg';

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
    price: 79,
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
    price: 19,
    priceLabel: 'One-time',
    priceNote: 'Personal license · Sync & Coach included',
    previewImage: '/assets/showcase/habit/habit-heatmap-16w.jpg',
    languages: ['English', 'Español', 'Português', 'Italiano', '日本語', 'Français'],
    media: [
      {
        id: 'habit-launch',
        label: 'App intro',
        caption: 'Liquid-chrome M launch reveal opening straight into your daily habit tracker.',
        type: 'video',
        src: '/assets/showcase/habit/habit-launch.mp4',
        poster: '/assets/showcase/habit/habit-launch-poster.jpg',
        aspect: 'wide',
        title: 'A calm opening built for daily momentum',
        description:
          'Every session begins with the sculpted liquid-chrome M reveal fading straight into your habit workspace—no ads, feeds, or distracting setup screens standing between you and today’s routine.',
        details: [
          {
            heading: 'Cloud sync or instant local demo',
            text: 'Sign in with Google to keep routines synced across devices, or press Use demo to explore locally inside your browser first.',
          },
          {
            heading: 'Remastered high-clarity launch',
            text: 'Recut directly from the live iPad app recording at higher resolution and cleaner framing with zero status-bar clutter.',
          },
          {
            heading: 'Clear daily promise upfront',
            text: 'Check in daily, protect streaks with freeze tokens, inspect 7-day completion trends, and keep every device aligned.',
          },
        ],
      },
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
    price: 24,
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
    price: 19,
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
    price: 29,
    priceLabel: 'One-time',
    priceNote: 'Personal license · Macros & grocery lists',
    features: [
      'Visual weekly meal board with drag-free copy and repeat scheduling',
      'Daily calorie and macro summaries calculated automatically from saved meals',
      'Automatic consolidated grocery lists sorted by aisle',
      'Adapts to training vs. rest days inside Maloxie Forge',
    ],
    highlights: [
      { label: 'Planning', value: 'Weekly' },
      { label: 'Groceries', value: 'Auto-built' },
      { label: 'In Forge', value: 'Included' },
    ],
  },
  {
    id: 'workout',
    name: 'Maloxie Workout',
    shortName: 'Workout',
    category: 'fitness',
    categoryLabel: 'Fitness & Nutrition',
    tagline: 'Fast, disciplined logging for every training session.',
    summary:
      'Build training splits, log sets and reps cleanly, and track progressive overload from session to session.',
    description:
      'Maloxie Workout is designed to stay out of the way between sets. Create custom routines, see last session numbers immediately, time rests cleanly, and review strength progression without bloated social feeds.',
    icon: '/assets/icons/maloxie-workout.png',
    accentHex: '#b8440e',
    theme: {
      primary: '#b8440e',
      hover: '#99370a',
      softBg: '#fdf2ec',
      border: '#efc9b4',
      onPrimary: '#ffffff',
    },
    price: 29,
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
  },
];

export const FORGE_PRODUCT = MALOXIE_PRODUCTS.find((p) => p.id === 'forge')!;
export const HABIT_PRODUCT = MALOXIE_PRODUCTS.find((p) => p.id === 'habit')!;
export const STANDALONE_PRODUCTS = MALOXIE_PRODUCTS.filter((p) => !p.isFlagship);
export const STANDALONE_TOTAL_VALUE = STANDALONE_PRODUCTS.reduce((sum, p) => sum + p.price, 0);
export const FORGE_SAVINGS = Math.max(0, STANDALONE_TOTAL_VALUE - FORGE_PRODUCT.price);

const MIN_STANDALONE_PRICE = Math.min(...STANDALONE_PRODUCTS.map((p) => p.price));

export const COMPARISON_POINTS = [
  {
    index: '01',
    title: 'Browse freely, sign in at checkout',
    summary:
      'Explore every app, walkthrough, and feature before creating an account. You only sign in when you are ready to buy and save your apps.',
  },
  {
    index: '02',
    title: 'Own one app—or save with Forge',
    summary: `Pick a single focused tool starting at ${formatPrice(MIN_STANDALONE_PRICE)}, or unlock all five apps together inside Maloxie Forge for ${formatPrice(FORGE_PRODUCT.price)} instead of ${formatPrice(STANDALONE_TOTAL_VALUE)} separately.`,
  },
  {
    index: '03',
    title: 'One calm account, lifetime library',
    summary:
      'Every purchase stays linked to your Maloxie account with instant access, clean order receipts, and a consistent design language across apps.',
  },
];
