import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ShoppingBag } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ReplayIntroControl, VideoStage } from './components/VideoStage';
import { ContactSection } from './components/ContactSection';
import { AppArcCarousel } from './components/AppArcCarousel';
import type { BagStep } from './components/BagDrawer';

const ProductWalkthroughPage = lazy(() =>
  import('./components/ProductWalkthroughPage').then((m) => ({
    default: m.ProductWalkthroughPage,
  }))
);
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
  COMPARISON_POINTS,
  FORGE_PRODUCT,
  FORGE_SAVINGS,
  MALOXIE_PRODUCTS,
  PRODUCT_FILTERS,
  STANDALONE_PRODUCTS,
  STANDALONE_TOTAL_VALUE,
  SUBSCRIPTION_PLANS,
  formatPrice,
  type MaloxieProduct,
  type ProductCategory,
} from './data/content';
import {
  generateOrderId,
  getCatalogItem,
  getOwnedProductIds,
  hasAccessToProduct,
  loadAccount,
  loadBag,
  loadOrders,
  saveAccount,
  saveBag,
  saveOrders,
  type CatalogEntry,
  type OrderRecord,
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
  const [billingMode, setBillingMode] = useState<'onetime' | 'monthly'>('onetime');
  const [activeProduct, setActiveProduct] = useState<MaloxieProduct | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.hash.match(/^#app\/([a-z0-9-]+)$/i);
    if (!match) return null;
    return MALOXIE_PRODUCTS.find((p) => p.id === match[1]) ?? null;
  });
  const savedScrollRef = useRef(0);
  const [contactProductId, setContactProductId] = useState<string>('forge');

  // Storefront state: visitors browse freely and sign in only when purchasing or opening their library.
  const [account, setAccount] = useState<UserAccount | null>(() => loadAccount());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());
  const [bagIds, setBagIds] = useState<string[]>(() => loadBag());
  const [bagOpen, setBagOpen] = useState(false);
  const [bagStep, setBagStep] = useState<BagStep>('bag');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<'checkout' | 'library'>('checkout');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const openWalkthrough = useCallback((product: MaloxieProduct) => {
    if (!activeProduct) {
      savedScrollRef.current = window.scrollY;
    }
    setActiveProduct(product);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#app/${product.id}`);
    }
  }, [activeProduct]);

  const closeWalkthrough = useCallback(() => {
    setActiveProduct(null);
    setMode('ambient');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#apps');
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollRef.current, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, []);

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

  const ownedIds = useMemo(
    () => getOwnedProductIds(orders, account?.email),
    [orders, account?.email]
  );
  const ownsForge = ownedIds.has('forge') || ownedIds.has('sub-all');

  useEffect(() => {
    saveAccount(account);
  }, [account]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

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

  // Lock page scrolling during the full-screen intro sequence.
  useEffect(() => {
    if (mode === 'intro') {
      document.body.style.overflow = 'hidden';
      window.scrollTo({ top: 0 });
    } else if (!activeProduct && !bagOpen && !libraryOpen && !authModalOpen) {
      document.body.style.overflow = '';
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
        const nextOwned = getOwnedProductIds(orders, nextAccount.email);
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
      } else {
        setLibraryOpen(true);
      }
    },
    [authReason, bagIds, orders, showToast]
  );

  const handleConfirmOrder = useCallback(() => {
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
        billingSuffix: entry.billingSuffix || undefined,
      }));

    if (items.length === 0) return;

    const total = items.reduce((sum, item) => sum + item.price, 0);
    const newOrder: OrderRecord = {
      id: generateOrderId(),
      userEmail: account.email,
      items,
      total,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setLastOrder(newOrder);
    setBagIds([]);
    setBagStep('confirmed');
  }, [account, bagIds]);

  const handleSignOut = useCallback(() => {
    setAccount(null);
    setLibraryOpen(false);
    showToast('Signed out of your Maloxie account');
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
    <div id="top" className="relative min-h-screen bg-obsidian text-ink">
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
            <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-4 px-6 pb-8 sm:px-10 sm:pb-10">
              <a
                href="#explore"
                className="inline-flex min-h-[40px] items-center gap-2.5 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] transition-colors hover:text-white whitespace-nowrap"
              >
                <span>Scroll to discover</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              </a>

              <ReplayIntroControl onReplayIntro={handleReplayIntro} />
            </div>
          </section>

          {/* Main seamless obsidian editorial canvas revealed on scroll */}
          <div className="relative bg-[#050506] text-white">
            {/* Subtle radial top glow illuminating the monumental masthead & 3D orbit */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[680px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(255,255,255,0.085),transparent_72%)]"
            />

            {/* Monumental Editorial Masthead Band */}
            <section
              id="explore"
              className="relative scroll-mt-20 mx-auto w-full max-w-7xl px-6 pb-16 pt-24 sm:px-10 sm:pb-20 sm:pt-32"
            >
              {/* Full-width serif masthead */}
              <div className="space-y-2 pb-12 sm:pb-16">
                <p className="font-display text-[clamp(2.5rem,9vw,8.25rem)] font-medium leading-[0.94] tracking-[-0.02em] text-white uppercase select-none">
                  Maloxie
                </p>
                <p className="pl-1 font-sans text-xs font-medium tracking-[0.42em] uppercase text-white/50 sm:text-sm">
                  Personal Suite
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 border-t border-white/[0.10] pt-12 lg:grid-cols-12 lg:items-end lg:gap-10">
                {/* Left: Editorial headline */}
                <div className="lg:col-span-7 space-y-6">
                  <h1 className="font-display text-[clamp(1.85rem,3.5vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.025em] text-white uppercase text-balance">
                    Build a calmer tomorrow
                  </h1>
                  <p className="max-w-lg text-[15px] leading-relaxed text-white/60 sm:text-base">
                    Six focused apps crafted for daily habits, body progress, study planning, meals, and workouts—available individually, or united inside Maloxie Forge. Browse freely; sign in only when you buy.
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
                      onClick={() => document.getElementById('apps')?.scrollIntoView({ behavior: 'smooth' })}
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
                      href="#forge"
                      className="inline-flex min-h-[44px] items-center whitespace-nowrap text-xs font-medium tracking-[0.08em] uppercase text-white/80 underline underline-offset-8 decoration-white/25 transition-colors hover:text-white hover:decoration-white tabular-nums"
                    >
                      Forge bundle · {formatPrice(FORGE_PRODUCT.price)}
                    </a>
                  </div>
                </div>
              </div>

              {/* Full-width sweeping 3D curved arc of the 6 real Maloxie app icons */}
              <div className="mt-14 pt-6 sm:mt-16">
                <AppArcCarousel
                  products={MALOXIE_PRODUCTS}
                  ownedIds={ownedIds}
                  bagIds={bagIds}
                  onSelectProduct={openWalkthrough}
                  onAddToBag={handleAddToBag}
                  onOpenBag={handleOpenBag}
                  onOpenLibrary={() => setLibraryOpen(true)}
                />
              </div>
            </section>

            {/* Dark obsidian editorial band housing #about, #forge, and #apps matching reference aesthetic */}
            <div className="relative bg-[#050506] text-white">
              {/* Subtle ambient top & middle illumination behind frosted glass boards */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_28%_at_50%_0%,rgba(255,255,255,0.06),transparent_70%),radial-gradient(ellipse_60%_30%_at_50%_58%,rgba(255,255,255,0.045),transparent_75%)]"
              />

              {/* 3-Column Frosted Obsidian Pillar Boards */}
              <section
                id="about"
                className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-6 pb-16 pt-20 sm:px-10 sm:pt-24"
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {COMPARISON_POINTS.map((point) => (
                    <div
                      key={point.index}
                      className="flex flex-col justify-between gap-6 rounded-[24px] border border-white/[0.11] p-7 sm:p-8 backdrop-blur-2xl"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0.065) 0%, rgba(16,16,18,0.86) 44%, rgba(9,9,11,0.97) 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
                      }}
                    >
                      <div className="space-y-5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.06] font-mono text-[11px] tabular-nums text-white/85">
                          {point.index}
                        </span>
                        <h2 className="font-sans text-sm font-semibold tracking-[0.04em] text-white">
                          {point.title}
                        </h2>
                        <p className="text-[13px] leading-relaxed text-white/62">
                          {point.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Featured Flagship Spotlight: Maloxie Forge (Frosted obsidian glass board) */}
              <section
                id="forge"
                className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-12 sm:px-10 sm:py-16"
              >
                <div
                  className="rounded-[28px] border border-white/[0.12] p-7 text-white backdrop-blur-2xl shadow-[0_32px_90px_rgba(0,0,0,0.65)] sm:p-10 lg:p-14"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.075) 0%, rgba(16,16,19,0.88) 38%, rgba(8,8,10,0.98) 100%)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.12), 0 32px 90px rgba(0,0,0,0.6)',
                  }}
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
                          <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/45 select-none">
                            Drag to turn
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/55">
                            Flagship · All 5 apps in one
                          </p>
                          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-white uppercase sm:text-4xl text-balance">
                            {FORGE_PRODUCT.name}
                          </h2>
                          <div className="flex flex-wrap items-baseline gap-3 pt-1">
                            <span className="font-sans text-3xl font-semibold tracking-tight tabular-nums text-white sm:text-4xl">
                              {formatPrice(FORGE_PRODUCT.price)}
                            </span>
                            {FORGE_SAVINGS > 0 && (
                              <>
                                <span className="font-mono text-sm line-through tabular-nums text-white/40">
                                  {formatPrice(STANDALONE_TOTAL_VALUE)}
                                </span>
                                <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-white/70">
                                  Save {formatPrice(FORGE_SAVINGS)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="max-w-2xl text-[15px] leading-relaxed text-white/68 sm:text-base">
                        {FORGE_PRODUCT.description}
                      </p>

                      <ul className="grid grid-cols-1 gap-3.5 border-t border-white/[0.09] pt-6 text-sm sm:grid-cols-2">
                        {FORGE_PRODUCT.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-3">
                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.07] text-white">
                              <Check className="h-3 w-3" />
                            </span>
                            <span className="leading-snug text-white/68">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-3.5 pt-3">
                        {forgeOwned ? (
                          <SoapBubbleButton
                            type="button"
                            onClick={() => setLibraryOpen(true)}
                            {...SUBTLE_DARK_BUBBLE}
                            tint="rgba(255, 255, 255, 0.09)"
                            className="group min-h-[48px] gap-4 whitespace-nowrap text-xs font-medium tracking-[0.1em] uppercase text-white"
                            style={{ padding: '6px 8px 6px 24px', color: '#ffffff' }}
                          >
                            <span>Owned · Open library</span>
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/10">
                              <Check className="h-4 w-4" />
                            </span>
                          </SoapBubbleButton>
                        ) : (
                          <>
                            <SoapBubbleButton
                              type="button"
                              onClick={() => handleBuyNow(FORGE_PRODUCT.id)}
                              {...SUBTLE_DARK_BUBBLE}
                              tint="rgba(255, 255, 255, 0.1)"
                              className="group min-h-[48px] gap-4 whitespace-nowrap text-xs font-medium tracking-[0.1em] uppercase text-white"
                              style={{ padding: '6px 8px 6px 24px', color: '#ffffff' }}
                            >
                              <span>Buy Forge · {formatPrice(FORGE_PRODUCT.price)}</span>
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/10">
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                              </span>
                            </SoapBubbleButton>

                            <button
                              type="button"
                              onClick={() =>
                                forgeInBag ? handleOpenBag() : handleAddToBag(FORGE_PRODUCT.id)
                              }
                              className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-white/[0.16] bg-white/[0.05] px-5 py-2 text-xs font-medium tracking-[0.08em] uppercase text-white transition-colors hover:border-white/35 hover:bg-white/[0.12] cursor-pointer"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>{forgeInBag ? 'View bag' : 'Add to bag'}</span>
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => openWalkthrough(FORGE_PRODUCT)}
                          className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap px-3 text-xs font-medium tracking-[0.08em] uppercase text-white/75 underline underline-offset-8 decoration-white/25 transition-colors hover:text-white hover:decoration-white cursor-pointer"
                        >
                          <span>View details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Right: Connected 5-App Visual Matrix with standalone value */}
                    <div className="lg:col-span-5 space-y-4 border-t border-white/[0.1] pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/55">
                          Included inside Forge
                        </p>
                        <span className="font-mono text-[11px] tabular-nums text-white/50">
                          {formatPrice(STANDALONE_TOTAL_VALUE)} value
                        </span>
                      </div>
                      <div className="divide-y divide-white/[0.08]">
                        {STANDALONE_PRODUCTS.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => openWalkthrough(app)}
                            className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-white/[0.04] cursor-pointer"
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
                                <p className="font-display text-lg font-medium text-white truncate">
                                  {app.name}
                                </p>
                                <p className="text-xs text-white/55 truncate">
                                  {app.tagline}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                              <span className="font-mono text-xs tabular-nums text-white/60">
                                {formatPrice(app.price)}
                              </span>
                              <ArrowUpRight className="h-4 w-4 text-white/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Overlapping Frosted Obsidian Glass Boards Grid (echoing IMG_4450 reference) */}
              <section
                id="apps"
                className="relative scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-28"
              >
                {/* Floating dark glass billing toggle & category filters above headline */}
                <div className="mb-10 flex flex-col items-center gap-4 text-center">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <div
                      role="tablist"
                      aria-label="Choose billing option"
                      className="inline-flex items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.06] p-1.5 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
                    >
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
                    </div>

                    {billingMode === 'onetime' && (
                      <div
                        role="tablist"
                        aria-label="Filter Maloxie products"
                        className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] p-1.5 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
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
                              className={`min-h-[34px] whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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

                  <p className="max-w-xl text-sm leading-relaxed text-white/55">
                    {billingMode === 'onetime'
                      ? 'Buy any single app for $14, grab Maloxie Forge for $30 one-time, or switch to Monthly Plans for all-in flexibility.'
                      : 'Choose all 5 standalone apps for $13/month (excluding Maloxie Forge), or unlock everything including Maloxie Forge for $20/month.'}
                  </p>
                </div>

                {/* Oversized crisp white headline positioned directly behind the frosted glass top rims */}
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative z-0 flex justify-center overflow-hidden select-none"
                  >
                    <h2 className="font-sans text-[clamp(3.8rem,13.5vw,10.5rem)] font-bold leading-[0.82] tracking-[-0.04em] text-white whitespace-nowrap">
                      Pricing
                    </h2>
                  </div>

                  {billingMode === 'onetime' ? (
                    <>
                      {/* Overlapping 3-column frosted obsidian glass boards */}
                      <div className="relative z-10 -mt-10 grid grid-cols-1 gap-5 sm:-mt-16 md:grid-cols-2 lg:-mt-20 lg:grid-cols-3">
                        {filteredProducts.map((product) => {
                          const { theme } = product;
                          const isOwned = hasAccessToProduct(product.id, ownedIds);
                          const inBag = bagIds.includes(product.id);
                          const isFeatured = Boolean(product.isFlagship);

                          return (
                            <article
                              key={product.id}
                              className={`group flex h-full flex-col justify-between rounded-[26px] border p-7 text-left transition-all duration-300 backdrop-blur-[28px] hover:-translate-y-1 sm:p-8 ${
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

                                  <div className="mt-6 flex items-baseline gap-2.5">
                                    <span className="font-sans text-4xl font-semibold tracking-tight tabular-nums text-white sm:text-[44px]">
                                      {formatPrice(product.price)}
                                    </span>
                                    <span className="font-mono text-[11px] tracking-[0.06em] uppercase text-white/48">
                                      {product.priceLabel}
                                    </span>
                                    {isOwned && (
                                      <span
                                        className="ml-auto inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-white"
                                      >
                                        <Check className="h-3 w-3" />
                                        Owned
                                      </span>
                                    )}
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
                                  <button
                                    type="button"
                                    onClick={() =>
                                      inBag ? handleOpenBag() : handleAddToBag(product.id)
                                    }
                                    className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.02em] transition-all cursor-pointer ${
                                      isFeatured
                                        ? 'bg-white text-[#08080a] shadow-[0_0_28px_rgba(255,255,255,0.22)] hover:bg-white/90'
                                        : inBag
                                          ? 'border border-white/35 bg-white/[0.14] text-white hover:bg-white/[0.20]'
                                          : 'border border-white/[0.14] bg-white/[0.04] text-white hover:border-white/30 hover:bg-white/[0.10]'
                                    }`}
                                  >
                                    <span>
                                      {inBag
                                        ? 'View in bag'
                                        : isFeatured
                                          ? 'Get Forge Suite'
                                          : `Add ${product.shortName}`}
                                    </span>
                                  </button>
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
                              className={`flex flex-col justify-between gap-6 rounded-[24px] border p-6 backdrop-blur-2xl sm:flex-row sm:items-center sm:p-7 ${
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
                                <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/50">
                                  {plan.badge}
                                </p>
                                <div className="flex flex-wrap items-baseline gap-2.5">
                                  <h3 className="font-display text-2xl font-medium text-white">
                                    {plan.name}
                                  </h3>
                                  <span className="font-sans text-xl font-semibold tabular-nums text-white">
                                    {formatPrice(plan.price)}
                                    <span className="text-xs font-normal text-white/50">
                                      {plan.billingSuffix}
                                    </span>
                                  </span>
                                </div>
                                <p className="text-xs leading-relaxed text-white/58">
                                  {plan.includesForge
                                    ? 'All 5 apps plus Maloxie Forge included.'
                                    : 'Habit, Study, Meal, Workout Log & Body Progress (excludes Forge).'}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  isSubscribed
                                    ? setLibraryOpen(true)
                                    : inBag
                                      ? handleOpenBag()
                                      : handleBuyNow(plan.id)
                                }
                                className={`inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold tracking-[0.02em] transition-all cursor-pointer ${
                                  plan.isFeatured
                                    ? 'bg-white text-[#08080a] shadow-[0_0_24px_rgba(255,255,255,0.18)] hover:bg-white/90'
                                    : 'border border-white/[0.16] bg-white/[0.06] text-white hover:border-white/35 hover:bg-white/[0.12]'
                                }`}
                              >
                                {isSubscribed
                                  ? 'Active'
                                  : inBag
                                    ? 'View in bag'
                                    : `Start ${formatPrice(plan.price)}/mo`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    /* Dramatic 2-column frosted obsidian Monthly Subscription boards overlapping Pricing */
                    <div className="relative z-10 mx-auto -mt-10 grid max-w-4xl grid-cols-1 gap-5 sm:-mt-16 md:grid-cols-2 lg:-mt-20">
                      {SUBSCRIPTION_PLANS.map((plan) => {
                        const isSubscribed = ownedIds.has(plan.id);
                        const inBag = bagIds.includes(plan.id);
                        const isFeatured = Boolean(plan.isFeatured);

                        return (
                          <article
                            key={plan.id}
                            className={`flex h-full flex-col justify-between rounded-[26px] border p-7 text-left transition-all duration-300 backdrop-blur-[28px] hover:-translate-y-1 sm:p-9 ${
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

                              <div className="mt-6 flex items-baseline gap-1.5">
                                <span className="font-sans text-5xl font-semibold tracking-tight tabular-nums text-white">
                                  {formatPrice(plan.price)}
                                </span>
                                <span className="font-mono text-sm text-white/50">
                                  {plan.billingSuffix}
                                </span>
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
                              <button
                                type="button"
                                onClick={() =>
                                  isSubscribed
                                    ? setLibraryOpen(true)
                                    : inBag
                                      ? handleOpenBag()
                                      : handleBuyNow(plan.id)
                                }
                                className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.02em] transition-all cursor-pointer ${
                                  isFeatured
                                    ? 'bg-white text-[#08080a] shadow-[0_0_28px_rgba(255,255,255,0.22)] hover:bg-white/90'
                                    : 'border border-white/[0.14] bg-white/[0.04] text-white hover:border-white/30 hover:bg-white/[0.10]'
                                }`}
                              >
                                {isSubscribed
                                  ? 'Manage in library'
                                  : inBag
                                    ? 'View in bag'
                                    : isFeatured
                                      ? `Subscribe All-Access · ${formatPrice(plan.price)}/mo`
                                      : `Subscribe 5 Apps · ${formatPrice(plan.price)}/mo`}
                              </button>
                              <p className="text-center font-mono text-[10px] tracking-[0.06em] uppercase text-white/45">
                                {plan.priceNote}
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              <ContactSection
                selectedProductId={contactProductId}
                onChangeProductId={setContactProductId}
              />
            </div>
          </div>
        </main>

        {/* Quiet Obsidian Footer */}
        <footer className="border-t border-white/[0.09] bg-[#050506] text-white">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#top"
                className="font-display text-lg font-semibold tracking-[0.08em] uppercase text-white"
              >
                Maloxie
              </a>
              <span className="text-xs text-white/48">
                © 2026 Maloxie. All rights reserved.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-7 text-xs font-medium tracking-wide uppercase text-white/55">
              <a href="#forge" className="transition-colors hover:text-white">
                Forge
              </a>
              <a href="#apps" className="transition-colors hover:text-white">
                Apps
              </a>
              <a href="#about" className="transition-colors hover:text-white">
                About
              </a>
              <a href="#contact" className="transition-colors hover:text-white">
                Contact
              </a>
              <button
                type="button"
                onClick={handleReplayIntro}
                className="transition-colors hover:text-white cursor-pointer"
              >
                Replay intro
              </button>
            </div>
          </div>
        </footer>
      </div>
        </>
      )}

      {/* Subtle transient bag toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-full bg-forest px-5 py-3 text-xs font-medium text-surface shadow-[0_18px_40px_rgba(7,9,8,0.28)]"
        >
          <span className="whitespace-nowrap">{toastMessage}</span>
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
