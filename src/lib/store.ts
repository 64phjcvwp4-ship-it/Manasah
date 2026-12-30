import {
  MALOXIE_PRODUCTS,
  SUBSCRIPTION_PLANS,
  type MaloxieProduct,
  type SubscriptionPlan,
} from '../data/content';

export const REVIEW_MAX_NAME_LENGTH = 60;
export const REVIEW_MAX_COMMENT_LENGTH = 400;
export const LICENSE_REF_MAX_LENGTH = 120;

export const VALID_CATALOG_IDS = new Set<string>([
  ...MALOXIE_PRODUCTS.map((p) => p.id),
  ...SUBSCRIPTION_PLANS.map((p) => p.id),
]);

export interface UserAccount {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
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
  userId?: string;
  userEmail: string;
  items: OrderItem[];
  total: number;
  originalTotal?: number;
  createdAt: string;
  updatedAt?: string;
  licenseRef?: string;
  status: 'Confirmed';
}

export interface PublicReview {
  id: string;
  productId: string;
  authorUid: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRatingSummary {
  average: number;
  count: number;
  reviews: PublicReview[];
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

const BAG_KEY = 'maloxie_bag_v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadBag(): string[] {
  if (typeof window === 'undefined') return [];
  const parsed = safeParse<string[]>(window.localStorage.getItem(BAG_KEY), []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id) => typeof id === 'string' && VALID_CATALOG_IDS.has(id));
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
  userUidOrEmail: string | null | undefined
): Set<string> {
  const owned = new Set<string>();
  if (!userUidOrEmail) return owned;
  const normalized = userUidOrEmail.trim().toLowerCase();
  for (const order of orders) {
    const matchesUid = order.userId && order.userId === userUidOrEmail;
    const matchesEmail =
      order.userEmail && order.userEmail.trim().toLowerCase() === normalized;
    if (!matchesUid && !matchesEmail) continue;
    for (const item of order.items) {
      owned.add(item.productId);
    }
  }
  return owned;
}

export function hasAccessToProduct(productId: string, ownedIds: Set<string>): boolean {
  if (ownedIds.has(productId)) return true;
  if (ownedIds.has('sub-all')) return true;
  if (productId !== 'forge' && productId !== 'sub-all' && ownedIds.has('forge')) return true;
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
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MLX-${stamp}${rand}`;
}

export function computeProductRatingMap(
  reviews: PublicReview[]
): Record<string, ProductRatingSummary> {
  const buckets: Record<string, { sum: number; reviews: PublicReview[] }> = {};
  for (const review of reviews) {
    if (!buckets[review.productId]) {
      buckets[review.productId] = { sum: 0, reviews: [] };
    }
    buckets[review.productId].sum += review.rating;
    buckets[review.productId].reviews.push(review);
  }
  const map: Record<string, ProductRatingSummary> = {};
  for (const [productId, bucket] of Object.entries(buckets)) {
    const count = bucket.reviews.length;
    map[productId] = {
      average: count > 0 ? Number((bucket.sum / count).toFixed(1)) : 0,
      count,
      reviews: [...bucket.reviews].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    };
  }
  return map;
}

export function getUserRatingsMap(
  reviews: PublicReview[],
  userUid: string | null | undefined
): Record<string, number> {
  const map: Record<string, number> = {};
  if (!userUid) return map;
  for (const review of reviews) {
    if (review.authorUid === userUid) {
      map[review.productId] = review.rating;
    }
  }
  return map;
}

export function getUserReviewsMap(
  reviews: PublicReview[],
  userUid: string | null | undefined
): Record<string, PublicReview> {
  const map: Record<string, PublicReview> = {};
  if (!userUid) return map;
  for (const review of reviews) {
    if (review.authorUid === userUid) {
      map[review.productId] = review;
    }
  }
  return map;
}
