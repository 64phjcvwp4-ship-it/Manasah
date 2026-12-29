import {
  MALOXIE_PRODUCTS,
  SUBSCRIPTION_PLANS,
  type MaloxieProduct,
  type SubscriptionPlan,
} from '../data/content';

export interface UserAccount {
  name: string;
  email: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  billingSuffix?: string;
}

export interface OrderRecord {
  id: string;
  userEmail: string;
  items: OrderItem[];
  total: number;
  originalTotal?: number;
  createdAt: string;
  status: 'Confirmed';
}

export interface CatalogEntry {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  priceLabel: string;
  billingSuffix: string;
  icon: string;
  isFlagship: boolean;
  isSubscription: boolean;
  gumroadUrl?: string;
  product?: MaloxieProduct;
  plan?: SubscriptionPlan;
}

export function getCatalogItem(id: string): CatalogEntry | undefined {
  const product = MALOXIE_PRODUCTS.find((p) => p.id === id);
  if (product) {
    return {
      id: product.id,
      name: product.name,
      shortName: product.shortName,
      subtitle: `${product.categoryLabel} · ${product.priceLabel}`,
      price: product.price,
      originalPrice: product.originalPrice,
      priceLabel: product.priceLabel,
      billingSuffix: '',
      icon: product.icon,
      isFlagship: Boolean(product.isFlagship),
      isSubscription: false,
      gumroadUrl: product.gumroadUrl,
      product,
    };
  }
  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === id);
  if (plan) {
    return {
      id: plan.id,
      name: plan.name,
      shortName: plan.shortName,
      subtitle: plan.includesForge ? 'All apps + Forge · Monthly' : '5 standalone apps · Monthly',
      price: plan.price,
      originalPrice: plan.originalPrice,
      priceLabel: plan.priceLabel,
      billingSuffix: plan.billingSuffix,
      icon: plan.icon,
      isFlagship: Boolean(plan.includesForge),
      isSubscription: true,
      gumroadUrl: plan.gumroadUrl,
      plan,
    };
  }
  return undefined;
}

const ACCOUNT_KEY = 'maloxie_account_v1';
const ORDERS_KEY = 'maloxie_orders_v1';
const BAG_KEY = 'maloxie_bag_v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadAccount(): UserAccount | null {
  if (typeof window === 'undefined') return null;
  const parsed = safeParse<UserAccount | null>(
    window.localStorage.getItem(ACCOUNT_KEY),
    null
  );
  if (!parsed || typeof parsed.email !== 'string' || typeof parsed.name !== 'string') {
    return null;
  }
  return parsed;
}

export function saveAccount(account: UserAccount | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (account) {
      window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
    } else {
      window.localStorage.removeItem(ACCOUNT_KEY);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function loadOrders(): OrderRecord[] {
  if (typeof window === 'undefined') return [];
  const parsed = safeParse<OrderRecord[]>(
    window.localStorage.getItem(ORDERS_KEY),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveOrders(orders: OrderRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function loadBag(): string[] {
  if (typeof window === 'undefined') return [];
  const parsed = safeParse<string[]>(
    window.localStorage.getItem(BAG_KEY),
    []
  );
  if (!Array.isArray(parsed)) return [];
  const validIds = new Set([
    ...MALOXIE_PRODUCTS.map((p) => p.id),
    ...SUBSCRIPTION_PLANS.map((p) => p.id),
  ]);
  return parsed.filter((id) => typeof id === 'string' && validIds.has(id));
}

export function saveBag(productIds: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BAG_KEY, JSON.stringify(productIds));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function getOwnedProductIds(
  orders: OrderRecord[],
  userEmail: string | null | undefined
): Set<string> {
  const owned = new Set<string>();
  if (!userEmail) return owned;
  const normalized = userEmail.trim().toLowerCase();
  for (const order of orders) {
    if (order.userEmail.trim().toLowerCase() !== normalized) continue;
    for (const item of order.items) {
      owned.add(item.productId);
    }
  }
  return owned;
}

export function hasAccessToProduct(
  productId: string,
  ownedIds: Set<string>
): boolean {
  if (ownedIds.has(productId)) return true;
  // All-Access Monthly ($20/mo) grants everything including Maloxie Forge.
  if (ownedIds.has('sub-all')) return true;
  // Maloxie Forge ($30 one-time) grants all five standalone apps.
  if (productId !== 'forge' && productId !== 'sub-all' && ownedIds.has('forge')) return true;
  // All 5 Apps Monthly ($13/mo) grants all five standalone apps, excluding Maloxie Forge.
  if (
    productId !== 'forge' &&
    productId !== 'sub-all' &&
    ownedIds.has('sub-apps')
  ) {
    return true;
  }
  return false;
}

export function generateOrderId(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `MLX-${suffix}`;
}

export interface AppRatingRecord {
  userEmail: string;
  productId: string;
  rating: number;
  updatedAt: string;
}

const RATINGS_KEY = 'maloxie_ratings_v1';

export function loadRatings(): AppRatingRecord[] {
  if (typeof window === 'undefined') return [];
  const parsed = safeParse<AppRatingRecord[]>(
    window.localStorage.getItem(RATINGS_KEY),
    []
  );
  return Array.isArray(parsed)
    ? parsed.filter(
        (r) =>
          r &&
          typeof r.userEmail === 'string' &&
          typeof r.productId === 'string' &&
          typeof r.rating === 'number' &&
          r.rating >= 1 &&
          r.rating <= 5
      )
    : [];
}

export function saveRatings(ratings: AppRatingRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function getUserRatingsMap(
  ratings: AppRatingRecord[],
  userEmail: string | null | undefined
): Record<string, number> {
  const map: Record<string, number> = {};
  if (!userEmail) return map;
  const normalized = userEmail.trim().toLowerCase();
  for (const record of ratings) {
    if (record.userEmail.trim().toLowerCase() === normalized) {
      map[record.productId] = record.rating;
    }
  }
  return map;
}

