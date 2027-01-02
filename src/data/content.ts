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
export const VIDEO_POSTER_SRC = '/assets/aistudio/maloxie_bg_poster_1080p.webp';
export const VIDEO_FINAL_FRAME_SRC = '/assets/aistudio/maloxie_final_frame.webp';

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
    icon: '/assets/icons/maloxie-forge.webp',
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
      'Replace 5 separate subscriptions with one calm suite: Habit, Body, Study, Meal, and Workout',
      'Stop bouncing between tabs—habits, meals, workouts, and study blocks share one daily timeline',
      'See how sleep, fueling, and consistency compound across your entire week in one place',
      'One login, one calm design language, and offline-ready sync—pay once instead of monthly',
    ],
    highlights: [
      { label: 'Apps included', value: '5 in 1' },
      { label: 'Workspace', value: 'Unified' },
      { label: 'Tracking', value: 'Connected' },
    ],
    gumroadUrl:
      readEnvUrl(import.meta.env.VITE_GUMROAD_FORGE_URL) ??
      'https://mullerman4.gumroad.com/l/tuoodht',
    previewImage: '/assets/showcase/forge/forge-tour-01.webp',
    media: [
      {
        id: 'forge-tour-1',
        label: 'Unified Overview',
        caption: 'All five Maloxie apps united under one calm, connected daily workspace.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-01.webp',
        aspect: 'wide',
        title: 'Five powerhouse apps in one seamless workspace',
        description: 'Maloxie Forge brings study planning, macro tracking, strength logging, body composition, and daily rituals together without switching apps or paying multiple subscriptions.',
        details: [
          { heading: 'Single login & sync', text: 'Real-time cloud sync and offline caching keep your entire week accessible instantly.' },
          { heading: 'Connected daily timeline', text: 'Morning habits inform training, meals align with workouts, and study blocks stay protected.' },
        ],
      },
      {
        id: 'forge-tour-2',
        label: 'Dashboard & Quick Guide',
        caption: 'Quick guide, demo mode toggle, and one-tap sign-in.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-02.webp',
        aspect: 'wide',
        title: 'Get started instantly in live or demo mode',
        description: 'Explore sample data locally or sign in with Google to save and sync your own workspace across desktop, iPad, and mobile.',
        details: [
          { heading: 'Demo Mode available', text: 'Test all 5 apps immediately with rich sample data before signing in.' },
          { heading: 'Quick Guide & Support', text: 'Direct access to support at maloxieforge@gmail.com and setup guides.' },
        ],
      },
      {
        id: 'forge-tour-3',
        label: 'Quick Examples',
        caption: 'Quick interactive preview cards to jump straight into any tool.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-03.webp',
        aspect: 'wide',
        title: 'Jump straight into active tasks with one tap',
        description: 'Preview cards for study sessions, meals, and hydration let you resume your active focus immediately from the dashboard.',
        details: [
          { heading: 'Active focus timers', text: 'Launch Pomodoro or deep work blocks directly.' },
          { heading: 'Hydration & habit rings', text: 'Check off daily rituals without navigating away.' },
        ],
      },
      {
        id: 'forge-tour-4',
        label: 'Maloxie AI Intelligence',
        caption: 'Built-in progress assistant reading your live logs across all five tools.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-04.webp',
        aspect: 'wide',
        title: 'AI intelligence that reads your live logs across all tools',
        description: 'Maloxie AI analyzes study blocks, macro deficits, strength PRs, body trends, and habit streaks without requiring external API keys.',
        details: [
          { heading: 'Unified briefing', text: 'Get synthesized summaries connecting your sleep, nutrition, and study pace.' },
          { heading: 'Zero configuration', text: 'Works instantly out of the box with your stored workspace data.' },
        ],
      },
      {
        id: 'forge-tour-5',
        label: 'Cross-App KPIs',
        caption: 'Study focus, nutrition today, training balance, body trend, and habit consistency.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-05.webp',
        aspect: 'wide',
        title: 'Monitor your entire week at a glance',
        description: 'Live KPI cards track study hours, protein intake, muscle balance, weight trajectory, and 7-day habit consistency simultaneously.',
        details: [
          { heading: 'Training balance', text: 'See whether your split is favoring push, pull, or legs.' },
          { heading: 'Macro tracking', text: 'Real-time progress toward caloric and protein targets.' },
        ],
      },
      {
        id: 'forge-tour-6',
        label: 'Workspace Briefing',
        caption: 'Interactive AI prompt responses and daily momentum summaries.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-06.webp',
        aspect: 'wide',
        title: 'Ask Maloxie AI about your workspace and macros',
        description: 'Query your training split, study sprint, or bottlenecks with pre-built prompt shortcuts or custom questions.',
        details: [
          { heading: 'Coordinate nutrition & training', text: 'Ensure your caloric intake matches high-output lifting days.' },
          { heading: 'Identify bottlenecks', text: 'Spot where consistency is dipping before momentum stalls.' },
        ],
      },
      {
        id: 'forge-tour-7',
        label: 'Study Planner',
        caption: 'Time-blocked schedules, Pomodoro focus, courses, grades, and exams.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-07.webp',
        aspect: 'wide',
        title: 'Complete academic workspace & grade ledger',
        description: 'Manage time-blocked schedules, weighted grade calculations, exam readiness, and Pomodoro focus sessions in one place.',
        details: [
          { heading: 'Weighted GPA calculation', text: 'Track assignment weights and exam scores automatically.' },
          { heading: 'Printable sheets', text: 'Export clean study schedules and task queues.' },
        ],
      },
      {
        id: 'forge-tour-8',
        label: 'Meal & Macro Kitchen',
        caption: 'Multi-week meal calendar, recipe library, and grocery list.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-08.webp',
        aspect: 'wide',
        title: 'Culinary & macro kitchen with auto-scaled grocery lists',
        description: 'Plan breakfast, lunch, dinner, and snacks across a multi-week calendar with automatic grocery cost calculation.',
        details: [
          { heading: 'Auto-scaled grocery lists', text: 'Generate precise ingredient lists scaled to your household size.' },
          { heading: 'Sunday prep workflow', text: 'Organize prep tasks by time required for efficient batch cooking.' },
        ],
      },
      {
        id: 'forge-tour-9',
        label: 'Workout & Overload Log',
        caption: 'Set-by-set overload tracking, rest timers, and PR detection.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-09.webp',
        aspect: 'wide',
        title: 'Strength and progressive overload logging',
        description: 'Log working sets, RPE, live rest timers, and auto-detected personal records with split templates and deload toggles.',
        details: [
          { heading: 'Live rest timers', text: 'Built-in audio/visual rest timer with +30s quick adjustments.' },
          { heading: 'Auto-detected PRs', text: 'Celebrate estimated 1RM and volume milestones instantly.' },
        ],
      },
      {
        id: 'forge-tour-10',
        label: 'Body Composition & Metrics',
        caption: 'Weight trend graphs, tape measurements, and clothing fit.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-10.webp',
        aspect: 'wide',
        title: 'Body composition and transformation tracking',
        description: 'Monitor weight trajectories, 8-site tape logs, clothing fit notes, and non-scale wins alongside progress photo comparisons.',
        details: [
          { heading: 'Weight trend charts', text: 'Smooth moving averages to filter out daily water weight fluctuations.' },
          { heading: 'Quick weigh-in logs', text: 'Record weight, energy levels, and check-in notes in seconds.' },
        ],
      },
      {
        id: 'forge-tour-11',
        label: 'Habit Rituals & Streaks',
        caption: '7-day consistency grid, streak freeze tokens, and reminders.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-11.webp',
        aspect: 'wide',
        title: 'Daily rituals and streak management',
        description: 'Check off daily habits, protect momentum with streak freeze tokens, and filter routines by mindfulness, focus, or fitness tags.',
        details: [
          { heading: 'Streak freeze tokens', text: 'Take a guilt-free rest day without breaking your active streak count.' },
          { heading: 'Context notes', text: 'Attach implementation intentions and notes to each habit card.' },
        ],
      },
      {
        id: 'forge-tour-12',
        label: 'Split Templates',
        caption: 'Pre-built and custom lifting splits with one-tap launch.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-12.webp',
        aspect: 'wide',
        title: 'Professional split templates ready to launch',
        description: 'Access Push, Pull, Legs, and Full Body templates with pre-loaded exercises, set counts, and target rep ranges.',
        details: [
          { heading: 'One-tap launch', text: 'Start any workout template instantly into your active session.' },
          { heading: 'AI-calibrated splits', text: 'Generate splits based on your muscle-group balance and recovery.' },
        ],
      },
      {
        id: 'forge-tour-13',
        label: 'Clothing Size & Fit',
        caption: 'Garment size logs, fit comfort ratings, and notes.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-13.webp',
        aspect: 'wide',
        title: 'Clothing fit tracker and non-scale wins',
        description: 'Track how jeans, tops, and tailoring fit over time alongside non-scale victories like posture and sustained energy.',
        details: [
          { heading: 'Fit comfort rating', text: 'Log whether garments fit snug, just right, or with room to move.' },
          { heading: 'Milestone ledger', text: 'Pin major physique and stamina wins to your profile.' },
        ],
      },
      {
        id: 'forge-tour-14',
        label: '8-Site Tape Ledger',
        caption: 'Chest, waist, hips, arms, thighs, shoulders, neck, and calves.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-14.webp',
        aspect: 'wide',
        title: 'Comprehensive 8-site tape measurement comparison',
        description: 'Compare baseline tape measurements against latest entries with automatic change calculations in centimeters or inches.',
        details: [
          { heading: '8-site precision', text: 'Track chest, waist, hips, arms, thighs, shoulders, neck, and calves.' },
          { heading: 'Recent entries log', text: 'Review historical tape progress with one-tap deletion.' },
        ],
      },
      {
        id: 'forge-tour-15',
        label: 'Personal Record Ledger',
        caption: 'Best lifts, estimated 1RM calculations, and strength milestones.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-15.webp',
        aspect: 'wide',
        title: 'Personal record ledger and strength goals',
        description: 'Keep a permanent record of your heaviest sets and estimated 1RMs while setting future strength targets with countdown dates.',
        details: [
          { heading: 'Estimated 1RM formula', text: 'Automatically computed from working weight and completed reps.' },
          { heading: 'Milestone badges', text: 'Mark goals as achieved when you hit your target numbers.' },
        ],
      },
      {
        id: 'forge-tour-16',
        label: 'Settings & Cloud Sync',
        caption: 'Secure Google account sync, export options, and support.',
        type: 'image',
        src: '/assets/showcase/forge/forge-tour-16.webp',
        aspect: 'wide',
        title: 'Secure cloud sync and offline data ownership',
        description: 'Your workspace is private and secure with Firebase Auth and Firestore storage, backed by local offline caching.',
        details: [
          { heading: 'Cross-device sync', text: 'Seamlessly switch between laptop, tablet, and phone.' },
          { heading: 'Direct founder support', text: 'Contact maloxieforge@gmail.com directly for fast, personal assistance.' },
        ],
      },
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
    icon: '/assets/icons/maloxie-habit.webp',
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
    previewImage: '/assets/showcase/habit/habit-heatmap-16w.webp',
    languages: ['English', 'Español', 'Português', 'Italiano', '日本語', 'Français'],
    media: [
      {
        id: 'habit-cards',
        label: 'Daily habits',
        caption: 'Habit cards with Freeze Tokens, built-in Focus Timer, reminders, custom tags, and daily logs.',
        type: 'image',
        src: '/assets/showcase/habit/habit-cards.webp',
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
        src: '/assets/showcase/habit/habit-heatmap-16w.webp',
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
        src: '/assets/showcase/habit/habit-calendar-month.webp',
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
        src: '/assets/showcase/habit/habit-activity-orb.webp',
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
        src: '/assets/showcase/habit/habit-coach.webp',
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
        src: '/assets/showcase/habit/habit-languages.webp',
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
      'No rigid all-or-nothing rules—set 1–7 day/wk goals with tags, search, and quick daily notes',
      'One rest day won’t wipe out a streak—Freeze Tokens shield momentum when life gets busy',
      'Trade guesswork for proof with a 16-week heatmap, monthly ratios, and 7-day activity bars',
      'Stay locked in with a built-in Focus Timer, gentle push alerts, and Maloxie Habit Coach',
      'Ready anywhere: 6 languages, Google cloud sync, local Demo mode, and Home Screen install',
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
    icon: '/assets/icons/maloxie-body.webp',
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
      'Stop stressing over daily water swings—smoothed trendlines reveal your real trajectory',
      'See where change actually happens with logs for waist, chest, arms, legs, and custom metrics',
      'Compare progress clearly with private, date-stamped side-by-side check-in photos',
      'Connect the dots between measurements, training, and meals inside Maloxie Forge',
    ],
    highlights: [
      { label: 'Trends', value: 'Smoothed' },
      { label: 'Photos', value: 'Private' },
      { label: 'In Forge', value: 'Included' },
    ],
    previewImage: '/assets/showcase/body/body-overview.webp',
    media: [
      {
        id: 'body-welcome',
        label: 'Welcome',
        caption: 'Personal Body Progress & Recomposition Tracker entrance with Google sync or Demo mode.',
        type: 'image',
        src: '/assets/showcase/body/body-welcome.webp',
        aspect: 'wide',
        title: 'See real physical change clearly over time',
        description:
          'Maloxie Body Progress opens inside a calm indigo studio with secure Google cloud sync, multilingual support (English, French, Spanish, Italian, Portuguese, Japanese), and instant offline Demo mode.',
        details: [
          {
            heading: 'Secure sync or instant Demo',
            text: 'Sign in with Google to keep weight logs, body measurements, progress photos, and AI insights synced across devices.',
          },
          {
            heading: 'Multilingual & unit options',
            text: 'Switch between lbs/in and kg/cm instantly from the sidebar control panel.',
          },
        ],
      },
      {
        id: 'body-overview',
        label: 'Dashboard',
        caption: 'Overview dashboard with active transformation goal, monthly summary, and telemetry pillars.',
        type: 'image',
        src: '/assets/showcase/body/body-overview.webp',
        aspect: 'wide',
        title: 'Your full body transformation tracked in one view',
        description:
          'Monitor active transformation goals (e.g. 16-Week Body Recomposition), monthly weight changes (-2.9 lbs), tape deltas, and check-in consistency across your active logs.',
        details: [
          {
            heading: 'Transformation goal ring',
            text: 'Tracks progress toward target weight (149.9 lbs) with remaining pounds and percentage complete.',
          },
          {
            heading: 'Monthly summary card',
            text: 'Summarizes weight change, monthly averages, and tape deltas for the active month.',
          },
        ],
      },
      {
        id: 'body-logs',
        label: 'Logs & measures',
        caption: 'Measurement Change Calculator comparing chest, waist, hips, arms, thighs, shoulders, neck, and calves.',
        type: 'image',
        src: '/assets/showcase/body/body-logs.webp',
        aspect: 'wide',
        title: 'Compare any two logged dates to see exact gain or loss per site',
        description:
          'Track every body site in detail with the Measurement Change Calculator—comparing Sep 1 to Nov 24 to reveal combined tape change (-5.9 in) and weight change (-13.4 lbs).',
        details: [
          {
            heading: 'Per-site gain / loss breakdown',
            text: 'Inspect start, end, delta inches, percentage change, and target metrics for chest, waist, hips, arms, thighs, and shoulders.',
          },
          {
            heading: 'Weight & notes log',
            text: 'Keep separate detailed history logs for raw scale entries alongside qualitative weekly notes.',
          },
        ],
      },
      {
        id: 'body-photos',
        label: 'Photos & compare',
        caption: 'Side-by-side progress photo comparison with Front, Side, and Back angle tabs.',
        type: 'image',
        src: '/assets/showcase/body/body-photos.webp',
        aspect: 'wide',
        title: 'Private side-by-side photo timeline by date and angle',
        description:
          'Compare front, side, or back check-in photos side-by-side or with an interactive split slider, pairing baseline weeks with current transformation milestones.',
        details: [
          {
            heading: 'Date-stamped comparison dropdowns',
            text: 'Select any Before and After dates to instantly review visual changes alongside weight and waist deltas.',
          },
        ],
      },
      {
        id: 'body-goals',
        label: 'Goals & BMI',
        caption: 'Goal Setting calculator with target weight, body fat %, measurements, and BMI tool.',
        type: 'image',
        src: '/assets/showcase/body/body-goals.webp',
        aspect: 'wide',
        title: 'Set target weight, body fat, and body measurement milestones',
        description:
          'Target metrics automatically draw reference lines on your trend charts. Includes a built-in BMI calculator and clothing size tracker.',
        details: [
          {
            heading: 'Target measurement cards',
            text: 'Set target chest, waist, hips, arms, thighs, and shoulders against your current numbers.',
          },
          {
            heading: 'Automatic BMI & healthy weight ranges',
            text: 'Calculates BMI live based on latest weight and height entries.',
          },
        ],
      },
      {
        id: 'body-timers',
        label: 'Timers & habits',
        caption: 'Workout rest timers, interval timers, and custom check-in reminders.',
        type: 'image',
        src: '/assets/showcase/body/body-timers.webp',
        aspect: 'wide',
        title: 'Workout timers and habit check-in browser reminders',
        description:
          'Run rest or interval timers (60s to 10m) and schedule daily or weekly browser notifications for weigh-ins, hydration, and weekly check-ins.',
        details: [
          {
            heading: 'Built-in workout timer',
            text: 'Chimes and browser alerts when rest countdowns hit zero.',
          },
          {
            heading: 'Check-in reminders',
            text: 'Automatic alerts while Maloxie is open or pinned as a PWA.',
          },
        ],
      },
      {
        id: 'body-wins',
        label: 'Motivation & wins',
        caption: 'Motivation Notes & Wins log capturing non-scale victories, strength PRs, and personal reminders.',
        type: 'image',
        src: '/assets/showcase/body/body-wins.webp',
        aspect: 'wide',
        title: 'Capture non-scale victories and strength milestones',
        description:
          'Record non-scale wins like clothing fit improvements, tape milestones, and energy peaks so motivation stays high beyond the scale.',
        details: [
          {
            heading: 'Categorized win filters',
            text: 'Filter easily between Wins, Milestones, and Motivations.',
          },
        ],
      },
      {
        id: 'body-ai',
        label: 'Maloxie AI',
        caption: 'Maloxie AI progress assistant powered directly by your saved tracker data.',
        type: 'image',
        src: '/assets/showcase/body/body-ai.webp',
        aspect: 'wide',
        title: 'A built-in AI progress assistant reading your tracker data',
        description:
          'Open Maloxie AI to get instant conversational summaries, pace projections, goal ETAs, and analysis of your measurements and weight trendlines.',
        details: [
          {
            heading: 'One-tap insight prompts',
            text: 'Ask “Give me a full progress summary”, “What is my weight pace & goal ETA?”, or “How are my measurements changing?”.',
          },
        ],
      },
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
    icon: '/assets/icons/maloxie-study.webp',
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
      'Never get blindsided by exam week—keep subjects, modules, and countdowns on one horizon',
      'Turn overwhelming syllabi into calm revision checklists paired with a clean focus timer',
      'End late-night cramming by balancing study load evenly across every week',
      'Align study blocks with daily habits and energy inside Maloxie Forge',
    ],
    highlights: [
      { label: 'Planning', value: 'By subject' },
      { label: 'Sessions', value: 'Timed focus' },
      { label: 'In Forge', value: 'Included' },
    ],
    previewImage: '/assets/showcase/study/study-dashboard.webp',
    media: [
      {
        id: 'study-welcome',
        label: 'Welcome',
        caption: 'Deep Work Edition opening with sculptural crimson emblem and focus quote.',
        type: 'image',
        src: '/assets/showcase/study/study-welcome.webp',
        aspect: 'wide',
        title: 'Study with surgical clarity',
        description:
          'Maloxie Study Planner opens inside a calm Deep Work studio with a liquid-crimson emblem, language selector, Google cloud sync, and instant local Demo access.',
        details: [
          {
            heading: 'Deep Work Edition',
            text: 'Time-block your week, lock in Pomodoro deep-work sprints, and schedule spaced reviews in one calm, structured workspace.',
          },
          {
            heading: 'Account & Demo sync',
            text: 'Sign in with Google to sync subjects, calendar tasks, and study stats across devices—or tap Continue as Maloxie to explore instantly.',
          },
        ],
      },
      {
        id: 'study-dashboard',
        label: 'Dashboard',
        caption: 'Daily Study Board with time-blocked progress ring, focus timer shortcuts, and quick classes.',
        type: 'image',
        src: '/assets/showcase/study/study-dashboard.webp',
        aspect: 'wide',
        title: 'Every daily study goal visible at a glance',
        description:
          'Open directly into your Daily Study Board with time-blocked hour progress, Top 3 daily priorities, active study streak counter, and quick-start starter guidance.',
        details: [
          {
            heading: 'Daily study goal ring',
            text: 'Tracks 0.0h of 4.0h target with percentage completion and active streak countdown.',
          },
          {
            heading: 'Start clean starter guide',
            text: 'Optional visual examples guide new visitors to add subjects, set Top 3 priorities, and time-block their day.',
          },
        ],
      },
      {
        id: 'study-calendar',
        label: 'Monthly calendar',
        caption: 'Monthly Calendar tracking December study hours, active sessions, and exam days.',
        type: 'image',
        src: '/assets/showcase/study/study-calendar.webp',
        aspect: 'wide',
        title: 'Month-by-month study rhythm and total hours',
        description:
          'Step back from daily tasks to inspect your full December calendar grid, tracking cumulative study hours (0.0h) and completed study sessions month by month.',
        details: [
          {
            heading: 'Cumulative study hours',
            text: 'Header tallies total monthly hours and session counts automatically as you log deep work.',
          },
          {
            heading: 'Fast month navigation',
            text: 'Step across months with chevron buttons while keeping your sidebar subject filters active.',
          },
        ],
      },
      {
        id: 'study-weekly',
        label: 'Weekly planner',
        caption: 'Weekly Planner board with Mon–Sat daily drop columns and unscheduled task backlog.',
        type: 'image',
        src: '/assets/showcase/study/study-weekly.webp',
        aspect: 'wide',
        title: 'Drop tasks directly into any day column',
        description:
          'Organize your full week from Monday to Saturday with dedicated daily cards, logged hour totals, and an unscheduled task backlog for flexible assignment planning.',
        details: [
          {
            heading: 'Unscheduled task backlog',
            text: 'Hold pending assignments and readings at the top before dragging them into daily columns.',
          },
          {
            heading: 'Per-day logged hours',
            text: 'Each day column tallies scheduled study hours automatically so heavy days stand out.',
          },
        ],
      },
      {
        id: 'study-schedule',
        label: 'Hourly schedule',
        caption: 'Daily Time-Blocked Schedule from 6:00 AM to 5:00 PM with 9 AM study block and 11 AM walk break.',
        type: 'image',
        src: '/assets/showcase/study/study-schedule.webp',
        aspect: 'wide',
        title: 'Time-block your day from morning to evening',
        description:
          'Plan every hour from 6:00 AM to 5:00 PM with color-coded subject tags, duration counters (e.g. 1.5h Chapter 3 review), and built-in screen-free walking breaks.',
        details: [
          {
            heading: 'Quick block creator bar',
            text: 'Add title, start time (e.g. 9:00 AM), duration (1.0h), and subject category in one line.',
          },
          {
            heading: 'Visual example guide',
            text: 'Preloaded example blocks demonstrate active recall and outdoor recovery scheduling.',
          },
        ],
      },
      {
        id: 'study-subjects',
        label: 'Subjects & goals',
        caption: 'Subject creator and course tracker with weekly hour goals and topic mastery progress bars.',
        type: 'image',
        src: '/assets/showcase/study/study-subjects.webp',
        aspect: 'wide',
        title: 'Manage courses, topic mastery, and weekly goals',
        description:
          'Set course codes (e.g., BIO 101), subject names, weekly hour goals (6h/wk), and color themes, then track topic mastery percentages and syllabus progress.',
        details: [
          {
            heading: 'Course code & color picker',
            text: 'Organize subjects with distinct color badges and weekly target hours.',
          },
          {
            heading: 'Topic mastery breakdown',
            text: 'Track completed modules (e.g. Week 1: Membrane Structure) and active course progress.',
          },
        ],
      },
      {
        id: 'study-grades',
        label: 'Academics & grades',
        caption: 'Subjects, Assignments, Exams & Tests, Grades, and Reading List manager.',
        type: 'image',
        src: '/assets/showcase/study/study-grades.webp',
        aspect: 'wide',
        title: 'All your academic records in one calm view',
        description:
          'Switch instantly between Subjects & Topics, Assignments, Exams & Tests, Grades, and Reading List tabs to keep academic deadlines organized.',
        details: [
          {
            heading: 'Tabbed academic manager',
            text: 'Isolate assignments, exam countdowns, grade transcripts, and course readings in a single tap.',
          },
        ],
      },
      {
        id: 'study-energy',
        label: 'Energy & breaks',
        caption: 'Energy Level Tracker (Morning, Afternoon, Evening 1–5 scale) and Distraction Log.',
        type: 'image',
        src: '/assets/showcase/study/study-energy.webp',
        aspect: 'wide',
        title: 'Match analytical study blocks to your peak energy windows',
        description:
          'Log daily cognitive energy (1–5) across Morning, Afternoon, and Evening windows, record observations, track 5-day patterns, and log distractions with concrete prevention countermeasures.',
        details: [
          {
            heading: 'Peak energy window matching',
            text: 'Identify whether morning focus or evening deep work yields better retention.',
          },
          {
            heading: 'Distraction countermeasure log',
            text: 'Name triggers quickly (e.g. phone alerts) and define a concrete prevention action.',
          },
        ],
      },
      {
        id: 'study-pomodoro',
        label: 'Pomodoro timer',
        caption: 'Pomodoro Deep-Work Timer (25/5, 50/10) with 28-Day Study Consistency heatmap.',
        type: 'image',
        src: '/assets/showcase/study/study-pomodoro.webp',
        aspect: 'wide',
        title: 'Pomodoro timer paired with a 28-day study consistency grid',
        description:
          'Run Focus (25m), Short Break (5m), and Long Break (15m) timers with auto-logging into your study hours, backed by a 28-day consistency heatmap.',
        details: [
          {
            heading: 'Preset & custom intervals',
            text: 'Switch between 25/5, 50/10, or custom focus/break durations.',
          },
          {
            heading: '28-day consistency blocks',
            text: 'Visualize 4 weeks of study habit consistency leading up to today.',
          },
        ],
      },
      {
        id: 'study-playbook',
        label: 'Study playbook',
        caption: 'Evidence-Based Study Playbook featuring Active Recall, Spaced Repetition (1-3-7-21), Feynman, Interleaving, Blurting, and Time-Boxing.',
        type: 'image',
        src: '/assets/showcase/study/study-playbook.webp',
        aspect: 'wide',
        title: 'Master evidence-based study methods',
        description:
          'Your built-in study playbook featuring 6 proven techniques: Active Recall, Spaced Repetition (1-3-7-21), Feynman Technique, Interleaving, Blurting Method, and Time-Boxing + Breaks.',
        details: [
          {
            heading: 'Spaced Repetition scheduler',
            text: 'Auto-create review tasks (+1, +3, +7, +21 days out) for any topic in one click.',
          },
          {
            heading: 'Actionable technique cards',
            text: 'Clear guidelines on how to pair each method with your daily and weekly planners.',
          },
        ],
      },
      {
        id: 'study-quotes',
        label: 'Focus quotes',
        caption: 'Study Focus Quote banner with Durant quotation and custom quote editor.',
        type: 'image',
        src: '/assets/showcase/study/study-quotes.webp',
        aspect: 'wide',
        title: 'Daily focus inspiration and personal quote saving',
        description:
          'Stay motivated with curated study philosophy quotes or add your own personal mantras and author credits right into your study dashboard.',
        details: [
          {
            heading: 'Custom quote editor',
            text: 'Save personal study reminders and author notes directly into your planner view.',
          },
        ],
      },
      {
        id: 'study-goals',
        label: 'Goals & review',
        caption: 'Semester & Weekly Goals manager and Sunday Weekly Review execution log.',
        type: 'image',
        src: '/assets/showcase/study/study-goals.webp',
        aspect: 'wide',
        title: 'Anchor weekly tasks to long-term semester goals',
        description:
          'Set semester and weekly goals, then complete your Sunday Weekly Review to reflect on execution quality, wins, estimation gaps, and next week’s primary focus.',
        details: [
          {
            heading: 'Sunday Weekly Review',
            text: 'Reflect on what went well, what to improve, and primary focus for next week.',
          },
        ],
      },
      {
        id: 'study-ai',
        label: 'Maloxie AI',
        caption: 'Maloxie AI Study Coach & chat assistant reading live task backlog and exam countdowns.',
        type: 'image',
        src: '/assets/showcase/study/study-ai.webp',
        aspect: 'wide',
        title: 'A built-in AI study coach reading your live planner',
        description:
          'Open Maloxie AI Study Coach to review active study progress, pending tasks, course workloads, and exam countdowns with instant conversational prompts.',
        details: [
          {
            heading: 'Live planner context',
            text: 'Automatically reads your study hours, streak, pending coursework, and exam schedule.',
          },
          {
            heading: 'One-tap prompt chips',
            text: 'Ask “What should I study today?”, “What assignments are due soon?”, or “When is my next exam?”.',
          },
        ],
      },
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
    icon: '/assets/icons/maloxie-meal.webp',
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
    previewImage: '/assets/showcase/meal/meal-overview.webp',
    media: [
      {
        id: 'meal-recipes-tour',
        label: 'Recipe tour',
        caption: 'Curved Recipe Showcase flowing directly into the 18-recipe visual masonry gallery.',
        type: 'video',
        src: '/assets/showcase/meal/meal-recipes-tour.mp4',
        poster: '/assets/showcase/meal/meal-recipes-poster.webp',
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
        src: '/assets/showcase/meal/meal-welcome.webp',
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
        src: '/assets/showcase/meal/meal-overview.webp',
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
        src: '/assets/showcase/meal/meal-calendar.webp',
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
        src: '/assets/showcase/meal/meal-showcase.webp',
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
        src: '/assets/showcase/meal/meal-drag-tray.webp',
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
        src: '/assets/showcase/meal/meal-templates.webp',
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
        src: '/assets/showcase/meal/meal-import.webp',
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
        src: '/assets/showcase/meal/meal-grocery.webp',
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
        src: '/assets/showcase/meal/meal-nutrition.webp',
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
        src: '/assets/showcase/meal/meal-prep.webp',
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
        src: '/assets/showcase/meal/meal-ai.webp',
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
      'Skip nightly “what’s for dinner?” fatigue with 18 plated recipes and a fast Drag Tray',
      'Plan an entire week in minutes with a 7-day board showing live kcal, P/C/F bars, and prep notes',
      'Stop starting from scratch—apply goal-matched templates or paste any web recipe in 3 steps',
      'Buy only what you need: auto-scaled grocery lists (1x–4x) with regional store price tracking',
      'Cook on time with TDEE/Macro Studio, kitchen timers, .ICS alerts, and Maloxie AI suggestions',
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
    tagline: 'Heavy iron, measured daily.',
    summary:
      'Log sets, reps, weight, RPE 1–10, rest timers, sleep, and body measurements—backed by auto PRs, Epley 1RM curves, and the Maloxie AI Crystal Ball.',
    description:
      'Maloxie Workout Log turns disciplined strength training into one calm studio. Launch Push, Pull, Legs, or Full Body splits in a tap, calculate exact volume and estimated 1RM live, track fatigue and deload weeks alongside sleep and body measurements, browse 26 illustrated exercises, and consult the Maloxie AI Crystal Ball to build periodized blocks.',
    icon: '/assets/icons/maloxie-workout.webp',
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
    priceNote: 'Personal license · 26 exercises & Crystal Ball AI',
    previewImage: '/assets/showcase/workout/workout-dashboard-hero.webp',
    media: [
      {
        id: 'workout-dashboard-hero',
        label: 'Dashboard',
        caption: 'Strength studio hero with molten emblem, quick actions, and four core telemetry pillars.',
        type: 'image',
        src: '/assets/showcase/workout/workout-dashboard-hero.webp',
        aspect: 'wide',
        title: 'Every set measured. Every overload earned.',
        description:
          'Open directly into a crisp frosted-glass strength workspace featuring one-tap Log Workout and Ask Maloxie AI actions, paired with the sculptural molten M emblem and your active training phase.',
        details: [
          {
            heading: 'Four core telemetry pillars',
            text: 'Jump cleanly across Set-by-Set Telemetry, Auto PR & Overload, Readiness & Metrics, and the Maloxie AI Crystal Ball.',
          },
          {
            heading: 'Top-bar studio navigation',
            text: 'Switch effortlessly between Dashboard, Workout Log, Progress, Library, and Maloxie AI without losing your active session.',
          },
          {
            heading: 'Ready for accumulation & deloads',
            text: 'Displays your live phase header directly beside quick-entry KPI cards for weekly volume, monthly sessions, and readiness.',
          },
        ],
      },
      {
        id: 'workout-welcome',
        label: 'Welcome',
        caption: 'Liquid indigo studio opening with Google cloud sync, local Guest mode, and license manager.',
        type: 'image',
        src: '/assets/showcase/workout/workout-welcome.webp',
        aspect: 'wide',
        title: 'Heavy iron, measured daily.',
        description:
          'Start inside a high-contrast glass entrance with the animated indigo M emblem, language selector, built-in license switcher, fullscreen toggle, and choice between Google cloud sync or local Guest mode.',
        details: [
          {
            heading: 'Cloud sync or local Guest mode',
            text: 'Sign in with Google once to stay signed in across devices—or continue immediately as a guest saving sets locally.',
          },
          {
            heading: 'Built-in license & language bar',
            text: 'Manage or switch your Gumroad license key, pick your interface language (EN), or enter fullscreen straight from the header.',
          },
          {
            heading: 'Replayable emblem motion',
            text: 'Tap the sculpted liquid emblem anytime to replay its pour reveal before entering your training dashboard.',
          },
        ],
      },
      {
        id: 'workout-dashboard-kpis',
        label: 'Overview KPIs',
        caption: 'Compact dashboard bento showing 7-day volume, monthly tonnage, readiness, PRs, goal, and Crystal Ball.',
        type: 'image',
        src: '/assets/showcase/workout/workout-dashboard-kpis.webp',
        aspect: 'wide',
        title: 'Your entire training week summarized in one calm grid',
        description:
          'Every essential number sits in its own clean frosted card—7-Day Volume Summary, Monthly Progress, Readiness & Deload, Top Tracked Lifts, Primary Goal, and a quick-ask Maloxie AI Crystal Ball widget.',
        details: [
          {
            heading: 'Live volume & session rollups',
            text: 'Track weekly tonnage, working sets, monthly sessions, and readiness state (Ready to Push) directly from the home view.',
          },
          {
            heading: 'Primary goal & bodyweight anchor',
            text: 'Keep targets like “Bench 100kg by March” pinned alongside your latest logged bodyweight for constant focus.',
          },
          {
            heading: 'Inline Crystal Ball prompt bar',
            text: 'Ask quick progression questions right from the dashboard without navigating away from your metrics.',
          },
        ],
      },
      {
        id: 'workout-logger-top',
        label: 'Active logger',
        caption: 'Active Workout Logger with Rest Timer presets, quick split selector, readiness, sleep, and warm-ups.',
        type: 'image',
        src: '/assets/showcase/workout/workout-logger-top.webp',
        aspect: 'wide',
        title: 'Fast session setup with rest timers and readiness built in',
        description:
          'Pick Push, Pull, Legs, or Full Body from the quick split selector, launch 60s–180s rest timers with alert notifications, and log energy (1–10), sleep hours & quality, joint pain notes, and warm-up items.',
        details: [
          {
            heading: 'One-tap Rest Timer & alerts',
            text: 'Start 60s, 90s, 120s, or 180s countdowns with background alert support right inside the sticky logger header.',
          },
          {
            heading: 'Readiness & deload flag',
            text: 'Pair each workout date and title with energy level, previous-night sleep hours/quality, injury notes, and a Deload toggle.',
          },
          {
            heading: 'Starter warm-up checklist',
            text: 'Load starter warm-ups in one tap or add custom mobility drills before stepping under the bar.',
          },
        ],
      },
      {
        id: 'workout-volume-builder',
        label: 'Volume builder',
        caption: 'Live Sets × Reps × Weight calculator, library quick-picker, Est. 1RM visual guide, and Save & Update PRs.',
        type: 'image',
        src: '/assets/showcase/workout/workout-volume-builder.webp',
        aspect: 'wide',
        title: 'Live volume math and rapid exercise picking between sets',
        description:
          'Calculate total volume and estimated 1RM automatically as you enter weight, sets, reps, RPE (1–10), and rest seconds—then tap movements from the filterable exercise grid or add any custom lift inline.',
        details: [
          {
            heading: 'Built-in Volume & 1RM Calculator',
            text: 'See exact working volume (kg) and estimated 1RM live, backed by a toggleable visual formula guide right underneath.',
          },
          {
            heading: 'Filterable quick-add movement grid',
            text: 'Search or filter by All, Chest, Back, Legs, Shoulders, Arms, Core, and Full Body to add exercises in one tap.',
          },
          {
            heading: 'One-tap Save & Update PRs',
            text: 'Commit total session volume and working sets to update your progressive overload charts and PR records automatically.',
          },
        ],
      },
      {
        id: 'workout-progress-chart',
        label: 'Strength curve',
        caption: 'Strength Progress Over Time chart with Est. 1RM, Top Weight, and Volume toggles plus Deload Week Tracker.',
        type: 'image',
        src: '/assets/showcase/workout/workout-progress-chart.webp',
        aspect: 'wide',
        title: 'Progressive overload curves and deload tracking at a glance',
        description:
          'Inspect every lift’s progression across Est. 1RM (kg), Top Weight (kg), and Volume (kg) while the top-right Deload Week Tracker monitors your 14-day average RPE and offers a one-tap Start Deload switch.',
        details: [
          {
            heading: 'Three switchable chart metrics',
            text: 'Toggle effortlessly between Epley Est. 1RM, Top Weight, and total Volume for any logged exercise.',
          },
          {
            heading: 'Fatigue & deload awareness',
            text: 'Track 14-day average RPE with a dedicated visual guide explaining when to trigger a structured recovery week.',
          },
          {
            heading: 'Multi-session overload table',
            text: 'Compare lift rows below the chart and tap any movement to spotlight its strength curve instantly.',
          },
        ],
      },
      {
        id: 'workout-volume-calendar',
        label: 'Volume & calendar',
        caption: '6-Week Weekly Training Volume Summary, 30-day muscle group split bars, and December monthly calendar.',
        type: 'image',
        src: '/assets/showcase/workout/workout-volume-calendar.webp',
        aspect: 'wide',
        title: 'Balance six-week tonnage with a full monthly training calendar',
        description:
          'Pair a 6-week rolling volume chart and 30-day volume breakdown by muscle group (Chest, Back, Legs, Shoulders, Arms) alongside a clear monthly calendar counting sessions, volume, PRs hit, and deload days.',
        details: [
          {
            heading: '6-week rolling tonnage trend',
            text: 'Spot training ramp-ups and light weeks immediately across dated weekly bars.',
          },
          {
            heading: '30-day muscle group split',
            text: 'Verify sets, total kg, and share percentage across Chest, Back, Legs, and more so no weak link goes unnoticed.',
          },
          {
            heading: 'Monthly progress overview',
            text: 'Review completed sessions, monthly volume, PRs hit, and deload days directly on the color-coded day grid.',
          },
        ],
      },
      {
        id: 'workout-analytics-orbit',
        label: 'Analytics orbit',
        caption: 'Stacked Analytics Orbit metric deck alongside the Recent Sessions training feed.',
        type: 'image',
        src: '/assets/showcase/workout/workout-analytics-orbit.webp',
        aspect: 'wide',
        title: 'Layered training analytics beside your recent session feed',
        description:
          'Glide straight from PR Milestones, 7-Day Volume, 6-Week Tonnage, Est. 1RM, and 30-Day Muscle Split inside the stacked Analytics Orbit card straight into your chronological Recent Sessions feed.',
        details: [
          {
            heading: 'Five metrics in one compact orbit',
            text: 'Preview PR count, weekly volume, tonnage bars, Epley 1RM, and muscle balance before diving into full Progress charts.',
          },
          {
            heading: 'Fast launch to logger',
            text: 'Jump straight into a Push, Pull, Legs, or Full Body workout via Open Logger or Log First Workout.',
          },
          {
            heading: 'Clean local-first footer',
            text: 'Direct support access to maloxieforge@gmail.com sits cleanly below the training feed.',
          },
        ],
      },
      {
        id: 'workout-body-metrics',
        label: 'PRs & metrics',
        caption: 'Personal Records tracker, Weight & Body Measurements log, and chronological Injury & Pain Notes history.',
        type: 'image',
        src: '/assets/showcase/workout/workout-body-metrics.webp',
        aspect: 'wide',
        title: 'Pair every PR with body measurements and joint recovery logs',
        description:
          'Track automatic PR milestones alongside dated check-ins for bodyweight (kg), body fat %, waist, chest, arms, and thighs—plus a chronological Injury & Pain Notes log pulled directly from your workout sessions.',
        details: [
          {
            heading: 'Auto-updated PR benchmarks',
            text: 'New heaviest lifts, estimated 1RMs, and set volumes register automatically with zero manual spreadsheet upkeep.',
          },
          {
            heading: 'Guided tape landmarks',
            text: 'Built-in visual guide explains exact landmarks for chest (sternum), waist (navel), mid-bicep, and mid-thigh check-ins.',
          },
          {
            heading: 'Recovery & joint monitoring',
            text: 'Every tightness or pain flag entered during logging surfaces chronologically so you can spot recurring issues early.',
          },
        ],
      },
      {
        id: 'workout-goals',
        label: 'Training goals',
        caption: 'Create Training Goal form paired with the Push / Pull / Legs target flow diagram.',
        type: 'image',
        src: '/assets/showcase/workout/workout-goals.webp',
        aspect: 'wide',
        title: 'Connect daily splits directly to measurable strength targets',
        description:
          'Set concrete strength goals by metric, exercise, starting weight, target weight, and deadline date—illustrated alongside how your Push, Pull, and Legs sessions converge on every PR target.',
        details: [
          {
            heading: 'Structured goal builder',
            text: 'Pick any tracked exercise, starting kg, goal kg, and target date to track real completion progress over time.',
          },
          {
            heading: 'Clear split-to-target visual',
            text: 'Toggleable diagram shows how balanced Push, Pull, and Legs sessions feed directly into your primary strength objective.',
          },
          {
            heading: 'Unified Library hub',
            text: 'Switch seamlessly between Goals, Templates (4), Exercise Library (26), and Reminders in the top pill bar.',
          },
        ],
      },
      {
        id: 'workout-templates',
        label: 'Split templates',
        caption: 'Custom Template builder beside Push, Pull, Legs, and Full Body preset cards.',
        type: 'image',
        src: '/assets/showcase/workout/workout-templates.webp',
        aspect: 'wide',
        title: 'Four battle-tested splits plus unlimited custom templates',
        description:
          'Launch straight into Push, Pull, Legs, or the 3-Day Full Body Compound Split with pre-filled set and rep ranges—or assemble and save your own custom upper/lower and hypertrophy templates.',
        details: [
          {
            heading: 'Four ready-to-run presets',
            text: 'Includes Push (Chest, Shoulders & Triceps), Pull (Posterior Chain & Lats), Legs (Squat & Hinge), and Full Body.',
          },
          {
            heading: 'Exact set & rep prescriptions',
            text: 'Each preset card lists movements like Barbell Bench Press (4×5–6), Weighted Pull-Up (4×6–8), and Barbell Back Squat (4×5).',
          },
          {
            heading: 'One-tap Start Workout',
            text: 'Send any preset or saved custom routine straight into the Active Workout Logger with movements pre-loaded.',
          },
        ],
      },
      {
        id: 'workout-exercise-library',
        label: '26 exercises',
        caption: 'Illustrated Exercise Library highlighting target muscles with form cues and custom movement creation.',
        type: 'image',
        src: '/assets/showcase/workout/workout-exercise-library.webp',
        aspect: 'wide',
        title: 'Twenty-six illustrated movements with exact muscle highlights',
        description:
          'Browse clean anatomical diagrams for Barbell Bench Press, Incline Dumbbell Press, Seated Cable Fly, Weighted Chest Dip, Deadlift, Pull-Up, and more—complete with concise form cues and a custom exercise creator.',
        details: [
          {
            heading: 'Muscle-highlighted illustrations',
            text: 'High-contrast indigo and amber diagrams clearly mark target muscle groups and bar or dumbbell movement paths.',
          },
          {
            heading: 'Concise form cues & How to Perform',
            text: 'Every card pairs crisp coaching reminders (like “Retract scapulae, leg drive”) with a full How to Perform breakdown.',
          },
          {
            heading: 'Add custom exercises anytime',
            text: 'Register specialty gym machines or variations with muscle group, equipment tag, and personal form cues.',
          },
        ],
      },
      {
        id: 'workout-reminders',
        label: 'Alerts & push',
        caption: 'Training & Habit Alerts with background Web Push, repeat-day scheduling, and AI alert diagram.',
        type: 'image',
        src: '/assets/showcase/workout/workout-reminders.webp',
        aspect: 'wide',
        title: 'Scheduled workout reminders with background web push alerts',
        description:
          'Enable background Web Push notifications so rest timers and scheduled training reminders arrive even when the browser is closed—complete with custom reminder titles, prompt notes, time, and repeat days.',
        details: [
          {
            heading: 'One-tap background push & Test Alert',
            text: 'Verify device delivery instantly before scheduling afternoon pulls, warm-up cues, or mobility sessions.',
          },
          {
            heading: 'Custom repeat-day scheduling',
            text: 'Pick Mon–Sun days, time of day, and motivating prompt notes like “Warm up shoulders and beat last week’s row volume.”',
          },
          {
            heading: 'Visual AI & push workflow',
            text: 'Includes a clear guide showing how logged sessions flow through Maloxie AI into timely mobile alerts.',
          },
        ],
      },
      {
        id: 'workout-ai-oracle',
        label: 'Maloxie AI',
        caption: 'Maloxie AI Oracle featuring the interactive Crystal Ball and Multi-Week & Deload Builder.',
        type: 'image',
        src: '/assets/showcase/workout/workout-ai-oracle.webp',
        aspect: 'wide',
        title: 'Consult the Crystal Ball or build a multi-week block',
        description:
          'Tap the glowing Maloxie AI Crystal Ball to analyze recent progressive overload, assess RPE and sleep recovery for deload timing, spot volume imbalances, or generate full multi-week periodized training blocks.',
        details: [
          {
            heading: 'Live history awareness',
            text: 'Displays your live sessions, PRs, and goal summary directly beneath the headline so guidance stays grounded in real logs.',
          },
          {
            heading: 'Four one-tap coaching prompts',
            text: 'Ask instantly about recent overload, deload readiness, hitting goals without burning out, or muscle-group imbalances.',
          },
          {
            heading: 'Multi-Week & Deload Builder',
            text: 'Toggle straight from chat coaching into generating structured progression and recovery blocks.',
          },
        ],
      },
    ],
    features: [
      'Walk in knowing your next session—launch Push/Pull/Legs splits, rest timers, and sleep logs in one tap',
      'Stop guessing weights in Notes with live volume math, auto PRs, Epley 1RM curves, and deload flags',
      'Train with clear form using 26 illustrated exercises, muscle maps, custom lifts, and 4 split templates',
      'Spot plateaus early across 6-week volume charts, 30-day muscle splits, body metrics, and joint notes',
      'Build smarter blocks with Maloxie AI Crystal Ball and background Web Push workout reminders',
    ],
    highlights: [
      { label: 'Exercises', value: '26 illustrated' },
      { label: 'AI Coach', value: 'Crystal Ball' },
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
    icon: '/assets/icons/maloxie-habit.webp',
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
    icon: '/assets/icons/maloxie-forge.webp',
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
