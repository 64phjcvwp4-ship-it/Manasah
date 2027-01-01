import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ShoppingBag, Star } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { ReplayIntroControl, VideoStage } from './components/VideoStage';
import { ContactSection } from './components/ContactSection';
import { PlanQuizSection } from './components/PlanQuizSection';
import { FaqSection } from './components/FaqSection';
import { InteractiveAppShowcaseHero } from './components/InteractiveAppShowcaseHero';
import { EditorialPillarsSection } from './components/EditorialPillarsSection';
import { PersuasionBridgeSection } from './components/PersuasionBridgeSection';
import { FounderNoteSection } from './components/FounderNoteSection';
import { AnimatedContent } from './components/AnimatedContent';
import { StarBorder } from './components/StarBorder';
import type { BagStep } from './components/BagDrawer';
import { installLuminousPress, productIdToAuraTone } from './lib/luminousPress';
import {
  auth,
  createOrderReceipt,
  deletePublicReview,
  loadPublicReviews,
  savePublicReview,
  signOutAccount,
  subscribeUserOrders,
  syncUserProfile,
  updateOrderLicenseRef,
} from './lib/firebase';

const loadWalkthroughModule = () =>
  import('./components/ProductWalkthroughPage').then((m) => ({
    default: m.ProductWalkthroughPage,
  }));
const ProductWalkthroughPage = lazy(loadWalkthroughModule);
const BagDrawer = lazy(() =>
  import('./components/BagDrawer').then((m) => ({ default: m.BagDrawer }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const LibraryDrawer = lazy(() =>
  import('./components/LibraryDrawer').then((m) => ({ default: m.LibraryDrawer }))
);
import { SoapBubbleButton } from './components/soap-bubble';
import { EnamelBadge } from './components/enamel-badge';
import { SUBTLE_DARK_BUBBLE } from './components/soap-bubble/subtle-preset';
import {
  FORGE_BUNDLE_DISCOUNT_PERCENT,
  FORGE_ORIGINAL_SAVINGS,
  FORGE_PER_APP_PRICE,
  FORGE_PRODUCT,
  FORGE_SAVINGS,
  MALOXIE_PRODUCTS,
  PRODUCT_FILTERS,
  SALE_EXPIRES_LABEL,
  SALE_EXPIRES_SHORT,
  SALE_LABEL,
  STANDALONE_ORIGINAL_TOTAL,
  STANDALONE_PRODUCTS,
  SUBSCRIPTION_PLANS,
  formatPrice,
  getDiscountPercent,
  getSavings,
  type MaloxieProduct,
  type ProductCategory,
} from './data/content';
import {
  computeProductRatingMap,
  generateOrderId,
  getCatalogItem,
  getOwnedProductIds,
  getUserRatingsMap,
  getUserReviewsMap,
  hasAccessToProduct,
  loadBag,
  saveBag,
  type CatalogEntry,
  type OrderRecord,
  type PublicReview,
  type UserAccount,
} from './lib/store';

export default function App() {
  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [mode, setMode] = useState<'intro' | 'ambient'>(
    prefersReducedMotion ? 'ambient' : 'intro'
  );
  const [isMuted, setIsMuted] = useState(true);
  const [replaySignal, setReplaySignal] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [billingMode, setBillingMode] = useState<'onetime' | 'monthly'>('monthly');
  const [activeProduct, setActiveProduct] = useState<MaloxieProduct | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.hash.match(/^#app\/([a-z0-9-]+)$/i);
    if (!match) return null;
    return MALOXIE_PRODUCTS.find((p) => p.id === match[1]) ?? null;
  });
  const savedScrollRef = useRef(0);
  const activeProductRef = useRef(activeProduct);
  activeProductRef.current = activeProduct;
  const [contactProductId, setContactProductId] = useState<string>('forge');

  // Storefront state: visitors browse freely; Firebase Auth syncs accounts, receipts, and public reviews.
  const [authReady, setAuthReady] = useState(false);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [publicReviews, setPublicReviews] = useState<PublicReview[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [bagIds, setBagIds] = useState<string[]>(() => loadBag());
  const [bagOpen, setBagOpen] = useState(false);
  const [bagStep, setBagStep] = useState<BagStep>('bag');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<'checkout' | 'library' | 'review'>('checkout');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const transitionTimersRef = useRef<number[]>([]);
  const lenisRef = useRef<Lenis | null>(null);
  const [transitionVeil, setTransitionVeil] = useState<{
    phase: 'entering' | 'revealing';
    product: MaloxieProduct | null;
    direction: 'open' | 'close';
  } | null>(null);

  const clearTransitionTimers = useCallback(() => {
    for (const id of transitionTimersRef.current) {
      window.clearTimeout(id);
    }
    transitionTimersRef.current = [];
  }, []);

  // Mount Lenis smooth scrolling (skipped when user prefers reduced motion).
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      anchors: { offset: -72 },
      allowNestedScroll: true,
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  // Mount global luminous press aura & preload the walkthrough bundle during idle time.
  useEffect(() => {
    const cleanupAura = installLuminousPress();
    const preloadTimer = window.setTimeout(() => {
      void loadWalkthroughModule();
    }, 900);
    return () => {
      cleanupAura();
      window.clearTimeout(preloadTimer);
      clearTransitionTimers();
    };
  }, [clearTransitionTimers]);

  const openWalkthrough = useCallback(
    (product: MaloxieProduct) => {
      // If switching between apps while already inside the walkthrough, swap cleanly with cross-stagger.
      if (activeProductRef.current) {
        if (activeProductRef.current.id === product.id) return;
        setActiveProduct(product);
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', `#app/${product.id}`);
        }
        return;
      }

      savedScrollRef.current = window.scrollY;
      void loadWalkthroughModule();

      if (prefersReducedMotion) {
        setActiveProduct(product);
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', `#app/${product.id}`);
        }
        return;
      }

      clearTransitionTimers();
      setTransitionVeil({ phase: 'entering', product, direction: 'open' });

      const swapId = window.setTimeout(() => {
        setActiveProduct(product);
        lenisRef.current?.scrollTo(0, { immediate: true, force: true });
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', `#app/${product.id}`);
        }
        setTransitionVeil({ phase: 'revealing', product, direction: 'open' });

        const doneId = window.setTimeout(() => {
          setTransitionVeil(null);
        }, 560);
        transitionTimersRef.current.push(doneId);
      }, 240);
      transitionTimersRef.current.push(swapId);
    },
    [clearTransitionTimers, prefersReducedMotion]
  );

  const closeWalkthrough = useCallback(() => {
    if (prefersReducedMotion) {
      setActiveProduct(null);
      setMode('ambient');
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '#apps');
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedScrollRef.current, behavior: 'instant' as ScrollBehavior });
        });
      }
      return;
    }

    clearTransitionTimers();
    const leavingProduct = activeProductRef.current;
    setTransitionVeil({ phase: 'entering', product: leavingProduct, direction: 'close' });

    const swapId = window.setTimeout(() => {
      setActiveProduct(null);
      setMode('ambient');
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '#apps');
        window.requestAnimationFrame(() => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(savedScrollRef.current, { immediate: true, force: true });
          } else {
            window.scrollTo({ top: savedScrollRef.current, behavior: 'instant' as ScrollBehavior });
          }
        });
      }
      setTransitionVeil({ phase: 'revealing', product: leavingProduct, direction: 'close' });

      const doneId = window.setTimeout(() => {
        setTransitionVeil(null);
      }, 520);
      transitionTimersRef.current.push(doneId);
    }, 220);
    transitionTimersRef.current.push(swapId);
  }, [clearTransitionTimers, prefersReducedMotion]);

  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/^#app\/([a-z0-9-]+)$/i);
      if (match) {
        const found = MALOXIE_PRODUCTS.find((p) => p.id === match[1]);
        if (found) setActiveProduct(found);
      } else {
        setActiveProduct(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Subscribe to Firebase Auth state (gates Firestore reads/writes on authReady + uid).
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const nextAccount: UserAccount = {
          uid: firebaseUser.uid,
          name:
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'Maloxie Buyer',
          email: (firebaseUser.email || '').toLowerCase(),
          photoURL: firebaseUser.photoURL || undefined,
          createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
        };
        setAccount(nextAccount);
        setSyncError(null);
        void syncUserProfile(firebaseUser).catch((error) => {
          setSyncError(
            error instanceof Error && error.message.includes('permission')
              ? 'Firestore rules are not active yet for your project. Publish firestore.rules in Firebase Console to enable cloud sync.'
              : 'Could not sync your profile right now.'
          );
        });
      } else {
        setAccount(null);
        setOrders([]);
        setSyncError(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public reviews once on startup (no PII, bounded by limit(200)).
  useEffect(() => {
    let active = true;
    void loadPublicReviews()
      .then((rows) => {
        if (active) setPublicReviews(rows);
      })
      .catch(() => {
        // Public reviews silently remain empty if rules aren't published yet.
      });
    return () => {
      active = false;
    };
  }, []);

  // Live-sync private receipts & Gumroad license keys for signed-in buyer.
  const accountUid = account?.uid;
  useEffect(() => {
    if (!authReady || !accountUid) return;
    const unsubscribe = subscribeUserOrders(
      accountUid,
      (rows) => {
        setOrders(rows);
        setSyncError(null);
      },
      (error) => {
        setSyncError(
          error.message.includes('permission') || error.message.includes('Missing or insufficient')
            ? 'Your library could not connect to Firestore. Publish firestore.rules in your Firebase Console to sync receipts across devices.'
            : 'Unable to load synced receipts right now.'
        );
      }
    );
    return unsubscribe;
  }, [authReady, accountUid]);

  const ownedIds = useMemo(
    () => getOwnedProductIds(orders, account?.uid || account?.email),
    [orders, account?.uid, account?.email]
  );
  const ownsForge = ownedIds.has('forge') || ownedIds.has('sub-all');

  const productRatingsMap = useMemo(
    () => computeProductRatingMap(publicReviews),
    [publicReviews]
  );

  const userRatings = useMemo(
    () => getUserRatingsMap(publicReviews, account?.uid),
    [publicReviews, account?.uid]
  );

  const userReviewsMap = useMemo(
    () => getUserReviewsMap(publicReviews, account?.uid),
    [publicReviews, account?.uid]
  );

  useEffect(() => {
    saveBag(bagIds);
  }, [bagIds]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const handleSaveReview = useCallback(
    async (productId: string, rating: number, comment: string) => {
      if (!account) {
        setAuthReason('review');
        setAuthModalOpen(true);
        return;
      }
      const existing = userReviewsMap[productId];
      try {
        const saved = await savePublicReview({
          productId,
          authorUid: account.uid,
          authorName: account.name,
          rating,
          comment,
          exists: Boolean(existing),
        });
        setPublicReviews((prev) => {
          const rest = prev.filter((r) => r.id !== saved.id);
          return [saved, ...rest];
        });
        const entry = getCatalogItem(productId);
        showToast(
          entry ? `Saved your ${rating}/5 review for ${entry.shortName}` : 'Review saved'
        );
      } catch (error) {
        const message =
          error instanceof Error && error.message.includes('permission')
            ? 'Publish firestore.rules in Firebase Console to post reviews.'
            : 'Could not save review right now.';
        showToast(message);
      }
    },
    [account, showToast, userReviewsMap]
  );

  const handleDeleteReview = useCallback(
    async (productId: string) => {
      if (!account) return;
      const existing = userReviewsMap[productId];
      if (!existing) return;
      try {
        await deletePublicReview(existing.id);
        setPublicReviews((prev) => prev.filter((r) => r.id !== existing.id));
        showToast('Review removed');
      } catch {
        showToast('Could not remove review right now.');
      }
    },
    [account, showToast, userReviewsMap]
  );

  const handleRateProduct = useCallback(
    (productId: string, rating: number) => {
      const existingComment = userReviewsMap[productId]?.comment ?? '';
      void handleSaveReview(productId, rating, existingComment);
    },
    [handleSaveReview, userReviewsMap]
  );

  const handleSaveLicenseRef = useCallback(
    async (orderId: string, licenseRef: string) => {
      if (!account) return;
      try {
        await updateOrderLicenseRef(account.uid, orderId, licenseRef);
        showToast('License key saved privately to your library');
      } catch {
        showToast('Could not save license key right now.');
      }
    },
    [account, showToast]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Track only the navbar reveal threshold (rAF-throttled) so scrolling never re-renders the page.
  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const viewport = window.innerHeight || 1;
      const next = y > viewport * 0.48;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Lock page scrolling & pause Lenis during the intro sequence or open overlays.
  useEffect(() => {
    const locked = mode === 'intro' || bagOpen || libraryOpen || authModalOpen;
    if (mode === 'intro') {
      document.body.style.overflow = 'hidden';
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo({ top: 0 });
      }
    } else if (!activeProduct && !bagOpen && !libraryOpen && !authModalOpen) {
      document.body.style.overflow = '';
    }

    if (lenisRef.current) {
      if (locked) {
        lenisRef.current.stop();
      } else {
        lenisRef.current.start();
      }
    }
  }, [mode, activeProduct, bagOpen, libraryOpen, authModalOpen]);

  const handleIntroComplete = useCallback(() => {
    setMode('ambient');
  }, []);

  const handleSkipIntro = useCallback(() => {
    setMode('ambient');
  }, []);

  const handleReplayIntro = useCallback(() => {
    setActiveProduct(null);
    setBagOpen(false);
    setLibraryOpen(false);
    setAuthModalOpen(false);
    setReplaySignal((prev) => prev + 1);
    setMode('intro');
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleOpenBag = useCallback(() => {
    setActiveProduct(null);
    setLibraryOpen(false);
    setBagStep('bag');
    setBagOpen(true);
  }, []);

  const handleOpenAccount = useCallback(() => {
    setActiveProduct(null);
    setBagOpen(false);
    if (account) {
      setLibraryOpen(true);
    } else {
      setAuthReason('library');
      setAuthModalOpen(true);
    }
  }, [account]);

  const handleAddToBag = useCallback(
    (productId: string) => {
      const entry = getCatalogItem(productId);
      if (!entry) return;

      if (hasAccessToProduct(productId, ownedIds)) {
        setLibraryOpen(true);
        return;
      }

      setBagIds((prev) => {
        if (prev.includes(productId)) return prev;
        // All-Access Monthly ($20/mo) and Forge ($30) cover all 5 apps—avoid double-charging.
        if (productId === 'sub-all') return ['sub-all'];
        if (productId === 'sub-apps') return ['sub-apps'];
        if (productId === 'forge') return ['forge'];
        if (prev.includes('sub-all') || prev.includes('forge')) return prev;
        if (prev.includes('sub-apps')) return prev;
        return [...prev, productId];
      });
      setBagStep('bag');
      showToast(`${entry.name} added to your bag`);
    },
    [ownedIds, showToast]
  );

  const handleRemoveFromBag = useCallback((productId: string) => {
    setBagIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const handleSwapToForge = useCallback(() => {
    setBagIds(['forge']);
    showToast('Switched to Maloxie Forge bundle');
  }, [showToast]);

  const handleBuyNow = useCallback(
    (productId: string) => {
      if (hasAccessToProduct(productId, ownedIds)) {
        setLibraryOpen(true);
        return;
      }

      setBagIds((prev) => {
        if (productId === 'sub-all') return ['sub-all'];
        if (productId === 'sub-apps') return ['sub-apps'];
        if (productId === 'forge') return ['forge'];
        if (prev.includes('sub-all') || prev.includes('forge')) return prev;
        if (prev.includes('sub-apps')) return prev;
        return prev.includes(productId) ? prev : [...prev, productId];
      });

      setLibraryOpen(false);

      if (account) {
        setBagStep('review');
        setBagOpen(true);
      } else {
        setAuthReason('checkout');
        setAuthModalOpen(true);
      }
    },
    [account, ownedIds]
  );

  const handleRequestCheckout = useCallback(() => {
    if (bagIds.length === 0) return;
    if (account) {
      setBagStep('review');
    } else {
      setBagOpen(false);
      setAuthReason('checkout');
      setAuthModalOpen(true);
    }
  }, [account, bagIds.length]);

  const handleAuthenticated = useCallback(
    (nextAccount: UserAccount) => {
      setAccount(nextAccount);
      setAuthModalOpen(false);

      if (authReason === 'checkout') {
        const nextOwned = getOwnedProductIds(orders, nextAccount.uid || nextAccount.email);
        const remainingIds = bagIds.filter((id) => !hasAccessToProduct(id, nextOwned));
        if (remainingIds.length === 0) {
          setBagIds([]);
          setLibraryOpen(true);
          showToast('You already own the selected apps');
        } else {
          setBagIds(remainingIds);
          setBagStep('review');
          setBagOpen(true);
        }
      } else if (authReason === 'library') {
        setLibraryOpen(true);
      } else {
        showToast(`Signed in as ${nextAccount.name.split(' ')[0]}`);
      }
    },
    [authReason, bagIds, orders, showToast]
  );

  const handleConfirmOrder = useCallback(
    async (licenseRef?: string) => {
      if (!account) {
        setBagOpen(false);
        setAuthReason('checkout');
        setAuthModalOpen(true);
        return;
      }

      const items = bagIds
        .map((id) => getCatalogItem(id))
        .filter((entry): entry is CatalogEntry => Boolean(entry))
        .map((entry) => ({
          productId: entry.id,
          name: entry.name,
          price: entry.price,
          originalPrice: entry.originalPrice,
          billingSuffix: entry.billingSuffix || undefined,
        }));

      if (items.length === 0 || isSavingOrder) return;

      const total = items.reduce((sum, item) => sum + item.price, 0);
      const originalTotal = items.reduce(
        (sum, item) => sum + (item.originalPrice ?? item.price),
        0
      );
      const orderId = generateOrderId();
      const newOrder: OrderRecord = {
        id: orderId,
        userId: account.uid,
        userEmail: account.email,
        items,
        total,
        originalTotal,
        licenseRef: licenseRef || undefined,
        createdAt: new Date().toISOString(),
        status: 'Confirmed',
      };

      setIsSavingOrder(true);
      try {
        await createOrderReceipt(account.uid, {
          id: orderId,
          items,
          total,
          originalTotal,
          licenseRef,
        });
        setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== orderId)]);
        setLastOrder(newOrder);
        setBagIds([]);
        setBagStep('confirmed');
        showToast('Receipt saved to your synced library');
      } catch (error) {
        const msg =
          error instanceof Error && error.message.includes('permission')
            ? 'Publish firestore.rules in Firebase Console to save receipts.'
            : 'Could not save receipt right now. Please try again.';
        showToast(msg);
      } finally {
        setIsSavingOrder(false);
      }
    },
    [account, bagIds, isSavingOrder, showToast]
  );

  const handleSignOut = useCallback(() => {
    void signOutAccount()
      .then(() => {
        setAccount(null);
        setOrders([]);
        setLibraryOpen(false);
        showToast('Signed out of your Maloxie account');
      })
      .catch(() => {
        showToast('Could not sign out right now.');
      });
  }, [showToast]);

  const pendingBagEntries = bagIds
    .map((id) => getCatalogItem(id))
    .filter((entry): entry is CatalogEntry => Boolean(entry));
  const pendingAllMonthly =
    pendingBagEntries.length > 0 && pendingBagEntries.every((e) => e.isSubscription);
  const pendingSummary =
    pendingBagEntries.length > 0
      ? `${pendingBagEntries.map((e) => e.shortName).join(', ')} · ${formatPrice(
          pendingBagEntries.reduce((sum, e) => sum + e.price, 0)
        )}${pendingAllMonthly ? '/mo' : ''}`
      : undefined;

  const filteredProducts = MALOXIE_PRODUCTS.filter((product) => {
    if (selectedCategory === 'all') return true;
    return product.category === selectedCategory;
  });

  const activeProductOwned = activeProduct
    ? hasAccessToProduct(activeProduct.id, ownedIds)
    : false;
  const activeProductViaForge = Boolean(
    activeProduct && !activeProduct.isFlagship && ownsForge && !ownedIds.has(activeProduct.id)
  );
  const forgeOwned = ownsForge;
  const forgeInBag = bagIds.includes('forge');

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-obsidian text-ink">
      {activeProduct ? (
        <Suspense fallback={<div className="min-h-screen bg-[#050506]" />}>
          <ProductWalkthroughPage
            product={activeProduct}
            isOwned={activeProductOwned}
            isViaForge={activeProductViaForge}
            inBag={bagIds.includes(activeProduct.id)}
            ownsForge={ownsForge}
            bagCount={bagIds.length}
            ownedIds={ownedIds}
            account={account}
            ratingSummary={productRatingsMap[activeProduct.id]}
            userReview={userReviewsMap[activeProduct.id]}
            userRating={userRatings[activeProduct.id] ?? 0}
            onRateProduct={account ? handleRateProduct : undefined}
            onSaveReview={handleSaveReview}
            onDeleteReview={handleDeleteReview}
            onRequestSignIn={() => {
              setAuthReason('review');
              setAuthModalOpen(true);
            }}
            onBack={closeWalkthrough}
            onSelectProduct={openWalkthrough}
            onBuyNow={handleBuyNow}
            onAddToBag={handleAddToBag}
            onOpenBag={handleOpenBag}
            onOpenLibrary={() => setLibraryOpen(true)}
          />
        </Suspense>
      ) : (
        <>
      {/* Persistent full-bleed 1080p video intro and seamless ambient alpine forest background */}
      <VideoStage
        mode={mode}
        isMuted={isMuted}
        replaySignal={replaySignal}
        onIntroComplete={handleIntroComplete}
        onSkipIntro={handleSkipIntro}
        onToggleMute={handleToggleMute}
      />

      {/* Website shell fades in smoothly as the intro concludes */}
      <div
        className={`relative z-10 transition-opacity duration-700 ease-out ${
          mode === 'ambient'
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={mode !== 'ambient'}
      >
        <Navbar
          scrolled={scrolled}
          bagCount={bagIds.length}
          account={account}
          onReplayIntro={handleReplayIntro}
          onOpenBag={handleOpenBag}
          onOpenAccount={handleOpenAccount}
        />

        <main>
          {/* First viewport after intro: pure unobstructed forest background with quiet bottom prompt */}
          <section
            aria-label="Maloxie scenic opening"
            className="relative flex min-h-[100svh] w-full flex-col justify-end"
          >
            <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-3 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 sm:pb-10">
              <a
                href="#explore"
                className="inline-flex min-h-[40px] items-center gap-2 font-mono text-[10px] font-medium tracking-[0.1em] uppercase text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] transition-colors hover:text-white whitespace-nowrap sm:gap-2.5 sm:text-[11px] sm:tracking-[0.14em]"
              >
                <span>Scroll to discover</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              </a>

              <ReplayIntroControl onReplayIntro={handleReplayIntro} />
            </div>
          </section>

          {/* Main seamless obsidian editorial canvas revealed on scroll */}
          <div className="relative overflow-x-clip bg-[#050506] text-white">
            {/* Subtle radial top glow illuminating the monumental masthead & 3D orbit */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[680px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(255,255,255,0.085),transparent_72%)]"
            />

            {/* Monumental Editorial Masthead Band */}
            <section
              id="explore"
              className="relative scroll-mt-20 mx-auto w-full max-w-7xl px-4 pb-14 pt-20 sm:px-10 sm:pb-20 sm:pt-32"
            >
              {/* Full-width display masthead */}
              <AnimatedContent distance={32} duration={0.85} className="space-y-2 pb-10 sm:pb-16">
                <p className="font-display text-[clamp(2rem,9vw,8.25rem)] font-medium leading-[0.94] tracking-[-0.02em] text-white uppercase select-none break-words">
                  Maloxie
                </p>
                <p className="pl-0.5 font-sans text-[11px] font-medium tracking-[0.28em] uppercase text-white/50 sm:pl-1 sm:text-sm sm:tracking-[0.42em]">
                  Personal Suite
                </p>
              </AnimatedContent>

              <AnimatedContent
                distance={28}
                duration={0.75}
                delay={0.08}
                className="grid grid-cols-1 gap-8 border-t border-white/[0.10] pt-10 sm:pt-12 lg:grid-cols-12 lg:items-end lg:gap-10"
              >
                {/* Left: Editorial headline */}
                <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                  <h1 className="font-display text-[clamp(1.38rem,4.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.025em] text-white uppercase text-balance">
                    Your routine shouldn’t live in five tabs
                  </h1>
                  <p className="max-w-lg text-[15px] leading-relaxed text-white/60 sm:text-base">
                    Juggling a habit app, gym log, meal planner, study timers, and scattered Notes gets tiring fast. Maloxie brings all five into calm, single-purpose apps you can own once—no subscription creep. Browse freely; sign in only when you buy.
                  </p>
                </div>

                {/* Right: Quiet numbered kicker + actions */}
                <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-5">
                  <div className="space-y-1.5 lg:text-right">
                    <span className="block font-mono text-[11px] tabular-nums text-white/45">
                      01
                    </span>
                    <p className="font-sans text-[11px] font-medium tracking-[0.16em] uppercase text-white/68">
                      Habits · Body · Study · Meals · Workout · Forge
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-5">
                    <SoapBubbleButton
                      type="button"
                      onClick={() => {
                        const target = document.getElementById('apps');
                        if (!target) return;
                        if (lenisRef.current) {
                          lenisRef.current.scrollTo(target, { offset: -72 });
                        } else {
                          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                        }
                      }}
                      {...SUBTLE_DARK_BUBBLE}
                      tint="rgba(255, 255, 255, 0.09)"
                      className="group min-h-[48px] gap-4 whitespace-nowrap text-xs font-medium tracking-[0.1em] uppercase text-white"
                      style={{ padding: '6px 8px 6px 24px', color: '#ffffff' }}
                    >
                      <span>Shop all 6 apps</span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10">
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </SoapBubbleButton>
                    <a
                      href="#apps"
                      onClick={() => setBillingMode('monthly')}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-xs font-medium tracking-[0.08em] uppercase text-white/80 underline underline-offset-8 decoration-white/25 transition-colors hover:text-white hover:decoration-white tabular-nums"
                    >
                      <span>All-Access</span>
                      <span className="text-rose-400/75 line-through">$40</span>
                      <span className="font-semibold text-emerald-400">$20/mo</span>
                      <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 no-underline">
                        50% OFF
                      </span>
                    </a>
                  </div>
                </div>
              </AnimatedContent>
            </section>

            {/* Full-bleed Glacé-inspired interactive app showcase hero replacing the carousel */}
            <InteractiveAppShowcaseHero
              products={MALOXIE_PRODUCTS}
              ownedIds={ownedIds}
              bagIds={bagIds}
              onSelectProduct={openWalkthrough}
              onAddToBag={handleAddToBag}
              onOpenBag={handleOpenBag}
              onOpenLibrary={() => setLibraryOpen(true)}
            />

            {/* Silky dark-to-light fade bridge into the editorial alabaster band */}
            <div
              aria-hidden="true"
              className="pointer-events-none h-24 w-full sm:h-36"
              style={{
                background:
                  'linear-gradient(180deg, #050506 0%, #101112 18%, #2e3030 40%, #727472 66%, #c8c9c5 85%, #f5f5f2 100%)',
              }}
            />

            {/* Bright alabaster editorial band housing #about (4-column photos) and #forge */}
            <div className="relative bg-[#f5f5f2] text-[#111315]">
              {/* Interactive 4-column editorial pillars showcase */}
              <EditorialPillarsSection
                products={MALOXIE_PRODUCTS}
                prefersReducedMotion={prefersReducedMotion}
                onSelectProduct={openWalkthrough}
                onScrollToForge={() => {
                  const target = document.getElementById('forge');
                  if (!target) return;
                  if (lenisRef.current) {
                    lenisRef.current.scrollTo(target, { offset: -72 });
                  } else {
                    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                  }
                }}
              />

              {/* Mirror + Agree + Cost of Waiting + Before/After Bridge */}
              <PersuasionBridgeSection
                onSelectProduct={openWalkthrough}
                onScrollToPricing={() => {
                  setBillingMode('monthly');
                  const target = document.getElementById('apps');
                  if (!target) return;
                  if (lenisRef.current) {
                    lenisRef.current.scrollTo(target, { offset: -72 });
                  } else {
                    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                  }
                }}
                onScrollToForge={() => {
                  const target = document.getElementById('forge');
                  if (!target) return;
                  if (lenisRef.current) {
                    lenisRef.current.scrollTo(target, { offset: -72 });
                  } else {
                    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                  }
                }}
              />

              {/* Featured Flagship Spotlight: Maloxie Forge (Elevated white editorial board on alabaster) */}
              <section
                id="forge"
                className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 pb-12 pt-16 sm:px-10 sm:pb-16 sm:pt-24"
              >
                <AnimatedContent
                  distance={42}
                  scale={0.98}
                  duration={0.85}
                  auraTone="pearl"
                  className="rounded-[24px] border border-black/[0.08] bg-white p-5 text-[#111315] shadow-[0_28px_80px_-24px_rgba(17,19,21,0.12)] sm:rounded-[28px] sm:p-10 lg:p-14"
                >
                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
                    {/* Left: Interactive 3D Enamel Badge + Serif Overview + Price & CTA */}
                    <div className="lg:col-span-7 space-y-6">
                      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
                        <div className="flex flex-col items-center gap-1.5 shrink-0">
                          <div className="h-28 w-28 sm:h-36 sm:w-36 cursor-grab active:cursor-grabbing">
                            <EnamelBadge
                              logo={FORGE_PRODUCT.icon}
                              alt="Interactive 3D Maloxie Forge enamel badge"
                              mode="3d"
                              variant="enamel"
                              finish="silver"
                              background="keep"
                              backing="#0f1210"
                              rim={1.9}
                              gloss={0.82}
                              depth={9}
                              tilt={14}
                              yaw={-18}
                              pinBack
                              interactive
                              dragMode="orbit"
                              className="h-full w-full"
                            />
                          </div>
                          <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#111315]/48 select-none">
                            Drag to turn
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#111315]/58">
                              Flagship · All 5 apps in one
                            </p>
                            <span className="rounded border border-emerald-700/20 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] uppercase text-emerald-800">
                              {FORGE_BUNDLE_DISCOUNT_PERCENT}% off value · ${FORGE_PER_APP_PRICE}/app
                            </span>
                            <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-[#111315]/52">
                              {SALE_EXPIRES_SHORT}
                            </span>
                          </div>
                          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111315] uppercase sm:text-4xl text-balance">
                            {FORGE_PRODUCT.name}
                          </h2>
                          <div className="flex flex-wrap items-baseline gap-3 pt-1">
                            <span className="font-sans text-3xl font-semibold tracking-tight tabular-nums text-emerald-700 sm:text-4xl">
                              {formatPrice(FORGE_PRODUCT.price)}
                            </span>
                            <span className="font-mono text-base line-through tabular-nums text-rose-600/70">
                              {formatPrice(FORGE_PRODUCT.originalPrice)}
                            </span>
                            <span className="font-mono text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-700 tabular-nums">
                              Save {formatPrice(FORGE_ORIGINAL_SAVINGS)} vs {formatPrice(STANDALONE_ORIGINAL_TOTAL)} separately
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="max-w-2xl text-[15px] leading-relaxed text-[#111315]/70 sm:text-base">
                        {FORGE_PRODUCT.description}
                      </p>

                      <ul className="grid grid-cols-1 gap-3.5 border-t border-black/[0.08] pt-6 text-sm sm:grid-cols-2">
                        {FORGE_PRODUCT.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-3">
                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-black/[0.12] bg-[#f5f5f2] text-[#111315]">
                              <Check className="h-3 w-3" />
                            </span>
                            <span className="leading-snug text-[#111315]/72">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-3.5 pt-3">
                        {forgeOwned ? (
                          <button
                            type="button"
                            onClick={() => setLibraryOpen(true)}
                            className="group inline-flex min-h-[48px] cursor-pointer items-center gap-4 whitespace-nowrap rounded-full bg-[#111315] py-1.5 pl-6 pr-2 text-xs font-medium tracking-[0.1em] uppercase text-white transition-colors hover:bg-[#23272b]"
                          >
                            <span>Owned · Open library</span>
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10">
                              <Check className="h-4 w-4" />
                            </span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleBuyNow(FORGE_PRODUCT.id)}
                              className="group inline-flex min-h-[48px] cursor-pointer items-center gap-4 whitespace-nowrap rounded-full bg-[#111315] py-1.5 pl-6 pr-2 text-xs font-medium tracking-[0.1em] uppercase text-white transition-colors hover:bg-[#23272b]"
                            >
                              <span>Buy Forge · {formatPrice(FORGE_PRODUCT.price)}</span>
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10">
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                forgeInBag ? handleOpenBag() : handleAddToBag(FORGE_PRODUCT.id)
                              }
                              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-black/15 bg-[#f5f5f2] px-5 text-xs font-medium tracking-[0.08em] uppercase text-[#111315] transition-colors hover:border-[#111315]/40 hover:bg-black/[0.06]"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>{forgeInBag ? 'View bag' : 'Add to bag'}</span>
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => openWalkthrough(FORGE_PRODUCT)}
                          className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap px-3 text-xs font-medium tracking-[0.08em] uppercase text-[#111315]/75 underline underline-offset-8 decoration-black/25 transition-colors hover:text-[#111315] hover:decoration-[#111315] cursor-pointer"
                        >
                          <span>View details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Right: Connected 5-App Visual Matrix with standalone value */}
                    <div className="lg:col-span-5 space-y-4 border-t border-black/[0.09] pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#111315]/55">
                          Included inside Forge
                        </p>
                        <span className="font-mono text-[11px] tabular-nums text-rose-600/75 line-through">
                          {formatPrice(STANDALONE_ORIGINAL_TOTAL)} regular
                        </span>
                      </div>
                      <div className="divide-y divide-black/[0.08]">
                        {STANDALONE_PRODUCTS.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => openWalkthrough(app)}
                            className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-black/[0.03] cursor-pointer rounded-lg px-1.5 -mx-1.5"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <img
                                src={app.icon}
                                alt={app.name}
                                loading="lazy"
                                decoding="async"
                                className="h-10 w-10 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
                              />
                              <div className="min-w-0">
                                <p className="font-display text-base font-medium text-[#111315] truncate sm:text-lg">
                                  {app.name}
                                </p>
                                <p className="text-xs text-[#111315]/58 truncate">
                                  {app.tagline}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <div className="flex items-baseline gap-1.5 font-mono text-xs tabular-nums">
                                <span className="text-rose-600/65 line-through">
                                  {formatPrice(app.originalPrice)}
                                </span>
                                <span className="font-medium text-emerald-700">
                                  {formatPrice(app.price)}
                                </span>
                              </div>
                              <ArrowUpRight className="h-4 w-4 text-[#111315]/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111315]" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </AnimatedContent>
              </section>
            </div>

            {/* Silky light-to-dark fade bridge into the obsidian Pricing section */}
            <div
              aria-hidden="true"
              className="pointer-events-none h-24 w-full sm:h-36"
              style={{
                background:
                  'linear-gradient(180deg, #f5f5f2 0%, #dcdcd8 16%, #999b98 38%, #454747 64%, #141516 84%, #050506 100%)',
              }}
            />

            {/* Dark obsidian editorial band housing Pricing (#apps), Quiz, and FAQ */}
            <div className="relative bg-[#050506] text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_28%_at_50%_0%,rgba(255,255,255,0.06),transparent_70%),radial-gradient(ellipse_60%_30%_at_50%_58%,rgba(255,255,255,0.045),transparent_75%)]"
              />

              {/* Overlapping Frosted Obsidian Glass Boards Grid (echoing IMG_4450 reference) */}
              <section
                id="apps"
                className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-16 sm:px-10 sm:py-28"
              >
                {/* Floating dark glass billing toggle & category filters above headline */}
                <div className="mb-10 flex flex-col items-center gap-4 text-center">
                  <div className="flex w-full flex-wrap items-center justify-center gap-3">
                    <div
                      role="tablist"
                      aria-label="Choose billing option"
                      className="inline-flex max-w-full items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.06] p-1.5 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={billingMode === 'monthly'}
                        onClick={() => setBillingMode('monthly')}
                        className={`min-h-[34px] whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          billingMode === 'monthly'
                            ? 'bg-white text-[#070709] shadow-[0_2px_12px_rgba(255,255,255,0.22)]'
                            : 'text-white/65 hover:text-white'
                        }`}
                      >
                        Monthly Plans
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={billingMode === 'onetime'}
                        onClick={() => setBillingMode('onetime')}
                        className={`min-h-[34px] whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          billingMode === 'onetime'
                            ? 'bg-white text-[#070709] shadow-[0_2px_12px_rgba(255,255,255,0.22)]'
                            : 'text-white/65 hover:text-white'
                        }`}
                      >
                        One-Time
                      </button>
                    </div>

                    {billingMode === 'onetime' && (
                      <div
                        role="tablist"
                        aria-label="Filter Maloxie products"
                        className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-1.5 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.45)] sm:rounded-full"
                      >
                        {PRODUCT_FILTERS.map((filter) => {
                          const isActive = selectedCategory === filter.id;
                          return (
                            <button
                              key={filter.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => setSelectedCategory(filter.id)}
                              className={`min-h-[34px] whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer sm:px-4 ${
                                isActive
                                  ? 'bg-white text-[#070709] shadow-[0_2px_12px_rgba(255,255,255,0.22)]'
                                  : 'text-white/65 hover:text-white'
                              }`}
                            >
                              {filter.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/12 px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-emerald-300 sm:rounded-full">
                    <span>{SALE_LABEL}</span>
                    <span className="text-emerald-200/70">·</span>
                    <span className="text-emerald-200/90">{SALE_EXPIRES_LABEL}</span>
                  </p>
                  <p className="max-w-xl text-sm leading-relaxed text-white/55">
                    {billingMode === 'monthly'
                      ? 'Start small with All 5 Apps Monthly at $13/mo (was $26/mo), or unlock everything including Maloxie Forge for $20/mo (was $40/mo)—cancel anytime.'
                      : 'Prefer to pay once? Individual apps are $14 (was $28), or get all 5 inside Maloxie Forge for $30 (was $60).'}
                  </p>
                </div>

                {/* Oversized crisp white headline positioned directly behind the frosted glass top rims */}
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative z-0 flex justify-center overflow-hidden select-none"
                  >
                    <h2 className="font-sans text-[clamp(2.9rem,15vw,10.5rem)] font-bold leading-[0.82] tracking-[-0.04em] text-white whitespace-nowrap">
                      Pricing
                    </h2>
                  </div>

                  {billingMode === 'onetime' ? (
                    <>
                      {/* Overlapping 3-column frosted obsidian glass boards */}
                      <div className="relative z-10 -mt-10 grid grid-cols-1 gap-5 sm:-mt-16 md:grid-cols-2 lg:-mt-20 lg:grid-cols-3">
                        {filteredProducts.map((product, idx) => {
                          const { theme } = product;
                          const isOwned = hasAccessToProduct(product.id, ownedIds);
                          const inBag = bagIds.includes(product.id);
                          const isFeatured = Boolean(product.isFlagship);

                          return (
                            <AnimatedContent
                              key={product.id}
                              distance={34}
                              duration={0.7}
                              delay={(idx % 3) * 0.07}
                              threshold={0.05}
                              className="h-full"
                            >
                            <article
                              data-aura-surface=""
                              data-aura-tone={productIdToAuraTone(product.id)}
                              className={`group flex h-full flex-col justify-between rounded-[24px] border p-5 text-left transition-all duration-300 backdrop-blur-md hover:-translate-y-1 sm:rounded-[26px] sm:p-8 ${
                                isFeatured
                                  ? 'border-white/[0.18]'
                                  : 'border-white/[0.11] hover:border-white/[0.20]'
                              }`}
                              style={{
                                background: isFeatured
                                  ? 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(22,22,26,0.72) 28%, rgba(11,11,13,0.96) 72%, rgba(8,8,10,0.99) 100%)'
                                  : `linear-gradient(180deg, rgba(255,255,255,0.085) 0%, rgba(17,17,20,0.74) 28%, rgba(10,10,12,0.96) 74%, rgba(7,7,9,0.99) 100%)`,
                                boxShadow: isFeatured
                                  ? 'inset 0 1px 0 rgba(255,255,255,0.18), 0 32px 80px -20px rgba(0,0,0,0.85)'
                                  : 'inset 0 1px 0 rgba(255,255,255,0.10), 0 24px 60px -24px rgba(0,0,0,0.75)',
                              }}
                            >
                              <div>
                                {/* Board header: Label, icon & bold price */}
                                <button
                                  type="button"
                                  onClick={() => openWalkthrough(product)}
                                  className="block w-full text-left cursor-pointer focus-visible:outline-offset-4"
                                >
                                  <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-1 min-w-0">
                                      <p className="font-sans text-xs font-medium text-white/75 truncate">
                                        {product.name}
                                      </p>
                                      <p className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/45">
                                        {product.categoryLabel}
                                        {!product.isFlagship ? ' · In Forge' : ' · 5 in 1'}
                                        {productRatingsMap[product.id] &&
                                          productRatingsMap[product.id].count > 0 && (
                                            <span className="ml-2 inline-flex items-center gap-1 align-middle text-amber-300">
                                              <Star className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
                                              <span className="tabular-nums">
                                                {productRatingsMap[product.id].average.toFixed(1)} ·{' '}
                                                {productRatingsMap[product.id].count}
                                              </span>
                                            </span>
                                          )}
                                      </p>
                                    </div>
                                    <img
                                      src={product.icon}
                                      alt={`${product.name} icon`}
                                      loading="lazy"
                                      decoding="async"
                                      className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105"
                                    />
                                  </div>

                                  <div className="mt-6 space-y-1.5">
                                    <div className="flex flex-wrap items-baseline gap-2.5">
                                      <span className="font-sans text-4xl font-semibold tracking-tight tabular-nums text-emerald-400 sm:text-[44px]">
                                        {formatPrice(product.price)}
                                      </span>
                                      <span className="font-mono text-lg line-through tabular-nums text-rose-400/75">
                                        {formatPrice(product.originalPrice)}
                                      </span>
                                      <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                                        {getDiscountPercent(product.price, product.originalPrice)}% OFF
                                      </span>
                                      {isOwned && (
                                        <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-white">
                                          <Check className="h-3 w-3" />
                                          Owned
                                        </span>
                                      )}
                                    </div>
                                    <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-white/48 tabular-nums">
                                      <span className="text-emerald-300/90">
                                        {isFeatured
                                          ? `Save ${formatPrice(FORGE_SAVINGS)} vs bundle · $${FORGE_PER_APP_PRICE}/app`
                                          : `Save ${formatPrice(getSavings(product.price, product.originalPrice))}`}
                                      </span>
                                      {' · '}
                                      {product.priceLabel}
                                    </p>
                                  </div>
                                </button>

                                {/* Crisp horizontal divider rule */}
                                <div className="my-7 h-px w-full bg-white/[0.09]" />

                                {/* Circular frosted checkmark feature rows matching reference */}
                                <ul className="space-y-3.5">
                                  {product.features.slice(0, 4).map((feature) => (
                                    <li
                                      key={feature}
                                      className="flex items-start gap-3 text-[13px] leading-snug text-white/62"
                                    >
                                      <span
                                        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.06]"
                                        style={{
                                          color: isFeatured ? '#ffffff' : theme.softBg,
                                        }}
                                      >
                                        <Check className="h-3 w-3" />
                                      </span>
                                      <span>{feature}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Bottom full-width capsule button matching reference */}
                              <div className="mt-9 space-y-3">
                                {isOwned ? (
                                  <button
                                    type="button"
                                    onClick={() => setLibraryOpen(true)}
                                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-white/[0.18] bg-white/[0.08] px-5 py-2.5 text-xs font-medium tracking-[0.04em] text-white transition-colors hover:bg-white/[0.14] cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Open in library</span>
                                  </button>
                                ) : (
                                  <StarBorder
                                    type="button"
                                    onClick={() =>
                                      inBag ? handleOpenBag() : handleAddToBag(product.id)
                                    }
                                    color={isFeatured ? 'rgba(255, 255, 255, 0.95)' : theme.primary}
                                    speed={isFeatured ? '4.8s' : '5.5s'}
                                    thickness={isFeatured ? 1.5 : 1}
                                    className="w-full"
                                    innerClassName={
                                      isFeatured
                                        ? 'min-h-[46px] !border-transparent !bg-white px-5 py-2.5 text-xs font-semibold tracking-[0.02em] !text-[#08080a] hover:!bg-white/92'
                                        : inBag
                                          ? 'min-h-[46px] !border-white/30 !bg-[#1b1b22] px-5 py-2.5 text-xs font-semibold tracking-[0.02em] text-white hover:!bg-[#24242c]'
                                          : 'min-h-[46px] px-5 py-2.5 text-xs font-semibold tracking-[0.02em] text-white'
                                    }
                                  >
                                    <span>
                                      {inBag
                                        ? 'View in bag'
                                        : isFeatured
                                          ? 'Get Forge Suite'
                                          : `Add ${product.shortName}`}
                                    </span>
                                  </StarBorder>
                                )}

                                <div className="flex items-center justify-between px-1 text-[11px]">
                                  <span
                                    className="inline-flex items-center gap-1.5 text-white/48"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="h-1.5 w-1.5 rounded-full"
                                      style={{ backgroundColor: isFeatured ? '#ffffff' : theme.primary }}
                                    />
                                    {product.priceNote}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => openWalkthrough(product)}
                                    className="inline-flex items-center gap-1 font-medium text-white/68 transition-colors hover:text-white cursor-pointer shrink-0 ml-2"
                                  >
                                    <span>
                                      {product.media && product.media.length > 0
                                        ? 'Walkthrough'
                                        : 'Details'}
                                    </span>
                                    <ArrowUpRight className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </article>
                            </AnimatedContent>
                          );
                        })}
                      </div>

                      {/* Always-visible compact Monthly Subscription strip below One-Time boards */}
                      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                        {SUBSCRIPTION_PLANS.map((plan) => {
                          const isSubscribed = ownedIds.has(plan.id);
                          const inBag = bagIds.includes(plan.id);
                          return (
                            <div
                              key={plan.id}
                              data-aura-surface=""
                              data-aura-tone={plan.includesForge ? 'pearl' : 'prismatic'}
                              className={`flex flex-col justify-between gap-5 rounded-[24px] border p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-7 ${
                                plan.isFeatured
                                  ? 'border-white/[0.18]'
                                  : 'border-white/[0.11]'
                              }`}
                              style={{
                                background: plan.isFeatured
                                  ? 'linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(16,16,20,0.88) 55%, rgba(8,8,10,0.98) 100%)'
                                  : 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(14,14,17,0.88) 55%, rgba(8,8,10,0.98) 100%)',
                                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
                              }}
                            >
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/50">
                                    {plan.badge}
                                  </p>
                                  <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                                    {getDiscountPercent(plan.price, plan.originalPrice)}% OFF
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-baseline gap-2.5">
                                  <h3 className="font-display text-2xl font-medium text-white">
                                    {plan.name}
                                  </h3>
                                  <div className="flex items-baseline gap-1.5 tabular-nums">
                                    <span className="font-mono text-xs line-through text-rose-400/75">
                                      {formatPrice(plan.originalPrice)}
                                    </span>
                                    <span className="font-sans text-xl font-semibold text-emerald-400">
                                      {formatPrice(plan.price)}
                                      <span className="text-xs font-normal text-white/50">
                                        {plan.billingSuffix}
                                      </span>
                                    </span>
                                  </div>
                                </div>
                                <p className="text-xs leading-relaxed text-white/58">
                                  {plan.includesForge
                                    ? 'All 5 apps plus Maloxie Forge included.'
                                    : 'Habit, Study, Meal, Workout Log & Body Progress (excludes Forge).'}
                                </p>
                              </div>

                              <StarBorder
                                type="button"
                                onClick={() =>
                                  isSubscribed
                                    ? setLibraryOpen(true)
                                    : inBag
                                      ? handleOpenBag()
                                      : handleBuyNow(plan.id)
                                }
                                color="rgba(255, 255, 255, 0.92)"
                                speed={plan.isFeatured ? '4.8s' : '6s'}
                                thickness={plan.isFeatured ? 1.5 : 1}
                                className="shrink-0"
                                innerClassName={
                                  plan.isFeatured
                                    ? 'min-h-[44px] !border-transparent !bg-white px-5 py-2 text-xs font-semibold tracking-[0.02em] !text-[#08080a] hover:!bg-white/92'
                                    : 'min-h-[44px] px-5 py-2 text-xs font-semibold tracking-[0.02em] text-white'
                                }
                              >
                                {isSubscribed
                                  ? 'Active'
                                  : inBag
                                    ? 'View in bag'
                                    : `Start ${formatPrice(plan.price)}/mo`}
                              </StarBorder>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <>
                    {/* Dramatic 2-column frosted obsidian Monthly Subscription boards overlapping Pricing */}
                    <div className="relative z-10 mx-auto -mt-10 grid max-w-4xl grid-cols-1 gap-5 sm:-mt-16 md:grid-cols-2 lg:-mt-20">
                      {SUBSCRIPTION_PLANS.map((plan, idx) => {
                        const isSubscribed = ownedIds.has(plan.id);
                        const inBag = bagIds.includes(plan.id);
                        const isFeatured = Boolean(plan.isFeatured);

                        return (
                          <AnimatedContent
                            key={plan.id}
                            distance={34}
                            duration={0.7}
                            delay={idx * 0.09}
                            threshold={0.05}
                            className="h-full"
                          >
                          <article
                            data-aura-surface=""
                            data-aura-tone={plan.includesForge ? 'pearl' : 'prismatic'}
                            className={`flex h-full flex-col justify-between rounded-[24px] border p-5 text-left transition-all duration-300 backdrop-blur-md hover:-translate-y-1 sm:rounded-[26px] sm:p-9 ${
                              isFeatured
                                ? 'border-white/[0.20]'
                                : 'border-white/[0.11] hover:border-white/[0.20]'
                            }`}
                            style={{
                              background: isFeatured
                                ? 'linear-gradient(180deg, rgba(255,255,255,0.13) 0%, rgba(22,22,26,0.72) 28%, rgba(11,11,13,0.96) 72%, rgba(8,8,10,0.99) 100%)'
                                : 'linear-gradient(180deg, rgba(255,255,255,0.085) 0%, rgba(17,17,20,0.74) 28%, rgba(10,10,12,0.96) 74%, rgba(7,7,9,0.99) 100%)',
                              boxShadow: isFeatured
                                ? 'inset 0 1px 0 rgba(255,255,255,0.20), 0 32px 80px -20px rgba(0,0,0,0.85)'
                                : 'inset 0 1px 0 rgba(255,255,255,0.10), 0 24px 60px -24px rgba(0,0,0,0.75)',
                            }}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="font-sans text-sm font-medium text-white/85">
                                    {plan.name}
                                  </p>
                                  <p className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/48">
                                    {plan.badge}
                                  </p>
                                </div>
                                {isSubscribed && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-white">
                                    <Check className="h-3 w-3" />
                                    Active
                                  </span>
                                )}
                              </div>

                              <div className="mt-6 space-y-1.5">
                                <div className="flex flex-wrap items-baseline gap-2.5">
                                  <span className="font-sans text-5xl font-semibold tracking-tight tabular-nums text-emerald-400">
                                    {formatPrice(plan.price)}
                                  </span>
                                  <span className="font-mono text-lg line-through tabular-nums text-rose-400/75">
                                    {formatPrice(plan.originalPrice)}
                                  </span>
                                  <span className="font-mono text-sm text-white/50">
                                    {plan.billingSuffix}
                                  </span>
                                  <span className="rounded border border-emerald-400/30 bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-300">
                                    {getDiscountPercent(plan.price, plan.originalPrice)}% OFF
                                  </span>
                                </div>
                                <p className="font-mono text-[10px] font-medium tracking-[0.08em] uppercase text-emerald-300/90 tabular-nums">
                                  Save {formatPrice(getSavings(plan.price, plan.originalPrice))}/mo while on launch sale
                                </p>
                              </div>
                              <p className="mt-2.5 text-[13px] leading-relaxed text-white/60">
                                {plan.description}
                              </p>

                              <div className="my-7 h-px w-full bg-white/[0.09]" />

                              <ul className="space-y-3.5">
                                {plan.features.map((feature) => (
                                  <li
                                    key={feature}
                                    className="flex items-start gap-3 text-[13px] leading-snug text-white/65"
                                  >
                                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.06] text-white">
                                      <Check className="h-3 w-3" />
                                    </span>
                                    <span>{feature}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="mt-9 space-y-3">
                              <StarBorder
                                type="button"
                                onClick={() =>
                                  isSubscribed
                                    ? setLibraryOpen(true)
                                    : inBag
                                      ? handleOpenBag()
                                      : handleBuyNow(plan.id)
                                }
                                color="rgba(255, 255, 255, 0.95)"
                                speed={isFeatured ? '4.8s' : '5.8s'}
                                thickness={isFeatured ? 1.5 : 1}
                                className="w-full"
                                innerClassName={
                                  isFeatured
                                    ? 'min-h-[46px] !border-transparent !bg-white px-5 py-2.5 text-xs font-semibold tracking-[0.02em] !text-[#08080a] hover:!bg-white/92'
                                    : 'min-h-[46px] px-5 py-2.5 text-xs font-semibold tracking-[0.02em] text-white'
                                }
                              >
                                {isSubscribed
                                  ? 'Manage in library'
                                  : inBag
                                    ? 'View in bag'
                                    : isFeatured
                                      ? `Subscribe All-Access · ${formatPrice(plan.price)}/mo`
                                      : `Subscribe 5 Apps · ${formatPrice(plan.price)}/mo`}
                              </StarBorder>
                              <p className="text-center font-mono text-[10px] tracking-[0.06em] uppercase text-white/45">
                                {plan.priceNote}
                              </p>
                            </div>
                          </article>
                          </AnimatedContent>
                        );
                      })}
                    </div>
                    <div className="mt-7 text-center">
                      <button
                        type="button"
                        onClick={() => setBillingMode('onetime')}
                        className="inline-flex min-h-[38px] items-center gap-1.5 text-xs text-white/58 underline underline-offset-4 decoration-white/25 transition-colors hover:text-white hover:decoration-white cursor-pointer"
                      >
                        <span>Prefer to pay once? View one-time licenses ($14 each or $30 Forge)</span>
                      </button>
                    </div>
                    </>
                  )}
                </div>
              </section>

              <PlanQuizSection
                ownedIds={ownedIds}
                bagIds={bagIds}
                onBuyNow={handleBuyNow}
                onAddToBag={handleAddToBag}
                onOpenBag={handleOpenBag}
                onOpenLibrary={() => setLibraryOpen(true)}
                onInspectProduct={openWalkthrough}
              />

              <FaqSection />
            </div>

            {/* Silky dark-to-light fade bridge into the alabaster Contact section & footer */}
            <div
              aria-hidden="true"
              className="pointer-events-none h-24 w-full sm:h-36"
              style={{
                background:
                  'linear-gradient(180deg, #050506 0%, #101112 18%, #2e3030 40%, #727472 66%, #c8c9c5 85%, #f5f5f2 100%)',
              }}
            />

            <div className="relative bg-[#f5f5f2] text-[#111315]">
              <FounderNoteSection />
              <ContactSection
                selectedProductId={contactProductId}
                onChangeProductId={setContactProductId}
              />
            </div>
          </div>
        </main>

        {/* Quiet Alabaster Footer continuing smoothly from Contact */}
        <footer className="border-t border-black/[0.08] bg-[#f5f5f2] text-[#111315]">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#top"
                className="font-display text-lg font-semibold tracking-[0.08em] uppercase text-[#111315]"
              >
                Maloxie
              </a>
              <span className="text-xs text-[#111315]/52">
                © 2026 Maloxie. All rights reserved.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-7 text-xs font-medium tracking-wide uppercase text-[#111315]/60">
              <a href="#forge" className="transition-colors hover:text-[#111315]">
                Forge
              </a>
              <a href="#apps" className="transition-colors hover:text-[#111315]">
                Apps
              </a>
              <a href="#about" className="transition-colors hover:text-[#111315]">
                About
              </a>
              <a href="#faq" className="transition-colors hover:text-[#111315]">
                FAQ
              </a>
              <a href="#contact" className="transition-colors hover:text-[#111315]">
                Contact
              </a>
              <button
                type="button"
                onClick={handleReplayIntro}
                className="transition-colors hover:text-[#111315] cursor-pointer"
              >
                Replay intro
              </button>
            </div>
          </div>
        </footer>
      </div>
        </>
      )}

      {/* Velvet obsidian curtain veil for silky-smooth walkthrough open/close */}
      {transitionVeil && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#050506] ${
            transitionVeil.phase === 'entering'
              ? 'maloxie-veil-entering'
              : 'maloxie-veil-revealing'
          }`}
        >
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background: transitionVeil.product
                ? `radial-gradient(ellipse 58% 48% at 50% 42%, ${transitionVeil.product.theme.primary}55 0%, transparent 72%)`
                : 'radial-gradient(ellipse 58% 48% at 50% 42%, rgba(255,255,255,0.12) 0%, transparent 72%)',
            }}
          />
          {transitionVeil.direction === 'open' && transitionVeil.product && (
            <div className="relative flex flex-col items-center gap-4 text-center">
              <img
                src={transitionVeil.product.icon}
                alt=""
                className="h-16 w-16 object-contain drop-shadow-[0_18px_40px_rgba(0,0,0,0.8)] transition-transform duration-300"
              />
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-white/65">
                {transitionVeil.product.name}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Subtle transient bag toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex w-fit max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl bg-forest px-4 py-2.5 text-center text-xs font-medium text-surface shadow-[0_18px_40px_rgba(7,9,8,0.28)] sm:flex-nowrap sm:rounded-full sm:px-5 sm:py-3"
        >
          <span>{toastMessage}</span>
          {bagIds.length > 0 && (
            <button
              type="button"
              onClick={handleOpenBag}
              className="whitespace-nowrap font-semibold underline underline-offset-4 text-white/90 hover:text-white cursor-pointer"
            >
              View bag ({bagIds.length})
            </button>
          )}
        </div>
      )}

      <Suspense fallback={null}>
        {bagOpen && (
          <BagDrawer
            open={bagOpen}
            step={bagStep}
            bagIds={bagIds}
            account={account}
            ownedIds={ownedIds}
            lastOrder={lastOrder}
            userRatings={userRatings}
            isSavingOrder={isSavingOrder}
            onRateProduct={handleRateProduct}
            onClose={() => setBagOpen(false)}
            onStepChange={setBagStep}
            onRemoveItem={handleRemoveFromBag}
            onSwapToForge={handleSwapToForge}
            onRequestCheckout={handleRequestCheckout}
            onConfirmOrder={handleConfirmOrder}
            onOpenLibrary={() => {
              setBagOpen(false);
              setLibraryOpen(true);
            }}
            onInspectProduct={openWalkthrough}
          />
        )}

        {libraryOpen && (
          <LibraryDrawer
            open={libraryOpen}
            account={account}
            orders={orders}
            ownedIds={ownedIds}
            userReviews={userReviewsMap}
            syncError={syncError}
            onSaveReview={handleSaveReview}
            onDeleteReview={handleDeleteReview}
            onSaveLicenseRef={handleSaveLicenseRef}
            onClose={() => setLibraryOpen(false)}
            onSignOut={handleSignOut}
            onInspectProduct={openWalkthrough}
          />
        )}

        {authModalOpen && (
          <AuthModal
            open={authModalOpen}
            reason={authReason}
            pendingSummary={pendingSummary}
            onClose={() => setAuthModalOpen(false)}
            onAuthenticated={handleAuthenticated}
          />
        )}
      </Suspense>
    </div>
  );
}
