import { MALOXIE_PRODUCTS } from '../data/content';

export interface UserAccount {
  name: string;
  email: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
}

export interface OrderRecord {
  id: string;
  userEmail: string;
  items: OrderItem[];
  total: number;
  createdAt: string;
  status: 'Confirmed';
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
  const validIds = new Set(MALOXIE_PRODUCTS.map((p) => p.id));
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
  // Owning Maloxie Forge grants access to all five standalone apps.
  if (productId !== 'forge' && ownedIds.has('forge')) return true;
  return false;
}

export function generateOrderId(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `MLX-${suffix}`;
}
