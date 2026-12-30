import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  LICENSE_REF_MAX_LENGTH,
  REVIEW_MAX_COMMENT_LENGTH,
  REVIEW_MAX_NAME_LENGTH,
  VALID_CATALOG_IDS,
  type OrderItem,
  type OrderRecord,
  type PublicReview,
} from './store';

// User-provided Firebase Web configuration for project "maloxie".
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCtVqO0J8vwjL7fBS6NB_hWZXl6LzG4RRM',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'maloxie.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'maloxie',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'maloxie.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '671853914507',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:671853914507:web:b5ea975a9c5bc7d8c4678e',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-7YEPXYBQ71',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isPermissionOrOfflineError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes('permission-denied') ||
    message.includes('Missing or insufficient permissions') ||
    message.includes('the client is offline') ||
    message.includes('UNAVAILABLE')
  );
}

// Validate Firestore connectivity once on startup (does not fail rendering if rules deny /test/connection).
async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration for project "maloxie".');
    }
  }
}
void testConnection();

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string' && value.length > 0) return value;
  return new Date().toISOString();
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function mapAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before finishing. Try again whenever you are ready.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window is already open.';
    case 'auth/unauthorized-domain':
      return 'This domain needs to be added to Authorized domains in your Firebase Console (Authentication → Settings).';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled yet. Enable it in your Firebase Console under Authentication → Sign-in method.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your connection and try again.';
    default:
      return error instanceof Error
        ? error.message
        : 'Could not complete Google Sign-In. Please try again.';
  }
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function syncUserProfile(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = clampString(
    user.displayName || user.email?.split('@')[0] || 'Maloxie Buyer',
    80
  );
  const email = clampString((user.email || '').toLowerCase(), 254);
  const photoURL = user.photoURL ? clampString(user.photoURL, 512) : undefined;

  if (!email) return;

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const updates: Record<string, unknown> = {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) updates.photoURL = photoURL;
      await updateDoc(ref, updates);
    } else {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeUserOrders(
  uid: string,
  onOrders: (orders: OrderRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = `users/${uid}/orders`;
  const q = query(
    collection(db, 'users', uid, 'orders'),
    where('userId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const next: OrderRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const items = Array.isArray(data.items)
          ? (data.items as OrderItem[]).slice(0, 10)
          : [];
        return {
          id: typeof data.id === 'string' ? data.id : docSnap.id,
          userId: uid,
          userEmail: auth.currentUser?.email || '',
          items,
          total: typeof data.total === 'number' ? data.total : 0,
          originalTotal:
            typeof data.originalTotal === 'number' ? data.originalTotal : undefined,
          status: 'Confirmed',
          licenseRef:
            typeof data.licenseRef === 'string' ? data.licenseRef : undefined,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      });
      next.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onOrders(next);
    },
    (error) => {
      const wrapped = new Error(error instanceof Error ? error.message : String(error));
      if (onError) {
        onError(wrapped);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createOrderReceipt(
  uid: string,
  order: {
    id: string;
    items: OrderItem[];
    total: number;
    originalTotal?: number;
    licenseRef?: string;
  }
): Promise<void> {
  const safeId = clampString(order.id.replace(/[^a-zA-Z0-9_-]/g, ''), 64);
  const path = `users/${uid}/orders/${safeId}`;
  const boundedItems = order.items.slice(0, 10).map((item) => {
    const clean: Record<string, unknown> = {
      productId: clampString(item.productId, 32),
      name: clampString(item.name, 80),
      price: Number(Math.max(0, Math.min(1000, item.price)).toFixed(2)),
    };
    if (typeof item.originalPrice === 'number') {
      clean.originalPrice = Number(Math.max(0, Math.min(2000, item.originalPrice)).toFixed(2));
    }
    if (item.billingSuffix) {
      clean.billingSuffix = clampString(item.billingSuffix, 16);
    }
    return clean;
  });

  const payload: Record<string, unknown> = {
    id: safeId,
    userId: uid,
    items: boundedItems,
    total: Number(Math.max(0, Math.min(1000, order.total)).toFixed(2)),
    status: 'Confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (typeof order.originalTotal === 'number') {
    payload.originalTotal = Number(
      Math.max(0, Math.min(2000, order.originalTotal)).toFixed(2)
    );
  }

  const trimmedLicense = order.licenseRef
    ? clampString(order.licenseRef, LICENSE_REF_MAX_LENGTH)
    : '';
  if (trimmedLicense) {
    payload.licenseRef = trimmedLicense;
  }

  try {
    await setDoc(doc(db, 'users', uid, 'orders', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderLicenseRef(
  uid: string,
  orderId: string,
  licenseRef: string
): Promise<void> {
  const safeId = clampString(orderId.replace(/[^a-zA-Z0-9_-]/g, ''), 64);
  const path = `users/${uid}/orders/${safeId}`;
  const cleanLicense = clampString(licenseRef, LICENSE_REF_MAX_LENGTH);

  try {
    await updateDoc(doc(db, 'users', uid, 'orders', safeId), {
      licenseRef: cleanLicense,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadPublicReviews(): Promise<PublicReview[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      orderBy('updatedAt', 'desc'),
      limit(200)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((docSnap): PublicReview | null => {
        const data = docSnap.data();
        const productId = typeof data.productId === 'string' ? data.productId : '';
        const authorUid = typeof data.authorUid === 'string' ? data.authorUid : '';
        const authorName = typeof data.authorName === 'string' ? data.authorName : 'Maloxie User';
        const rating = typeof data.rating === 'number' ? Math.round(data.rating) : 0;
        const comment = typeof data.comment === 'string' ? data.comment : '';
        if (!VALID_CATALOG_IDS.has(productId) || !authorUid || rating < 1 || rating > 5) {
          return null;
        }
        return {
          id: docSnap.id,
          productId,
          authorUid,
          authorName,
          rating,
          comment,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .filter((item): item is PublicReview => item !== null)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (error) {
    if (isPermissionOrOfflineError(error)) {
      console.warn('Public reviews unavailable yet:', error instanceof Error ? error.message : String(error));
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePublicReview(input: {
  productId: string;
  authorUid: string;
  authorName: string;
  rating: number;
  comment: string;
  exists?: boolean;
}): Promise<PublicReview> {
  if (!VALID_CATALOG_IDS.has(input.productId)) {
    throw new Error('Invalid product selected for review.');
  }
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const firstWord = input.authorName.trim().split(/\s+/)[0] || 'Buyer';
  const safeName = clampString(firstWord, REVIEW_MAX_NAME_LENGTH);
  const safeComment = clampString(input.comment, REVIEW_MAX_COMMENT_LENGTH);
  const reviewId = `${input.productId}_${input.authorUid}`;
  const path = `reviews/${reviewId}`;
  const ref = doc(db, 'reviews', reviewId);

  try {
    const docExists = input.exists ?? (await getDoc(ref)).exists();
    if (docExists) {
      await updateDoc(ref, {
        authorName: safeName,
        rating,
        comment: safeComment,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        productId: input.productId,
        authorUid: input.authorUid,
        authorName: safeName,
        rating,
        comment: safeComment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const now = new Date().toISOString();
    return {
      id: reviewId,
      productId: input.productId,
      authorUid: input.authorUid,
      authorName: safeName,
      rating,
      comment: safeComment,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, input.exists ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deletePublicReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
