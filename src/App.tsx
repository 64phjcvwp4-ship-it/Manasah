import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ShoppingBag } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { AmbientControls, VideoStage } from './components/VideoStage';
import { ReaderDrawer } from './components/ReaderDrawer';
import { ContactSection } from './components/ContactSection';
import { AppShowcase } from './components/AppShowcase';
import { AppArcCarousel } from './components/AppArcCarousel';
import { BagDrawer, type BagStep } from './components/BagDrawer';
import { AuthModal } from './components/AuthModal';
import { LibraryDrawer } from './components/LibraryDrawer';
import { SoapBubbleButton } from './components/soap-bubble';
import { EnamelBadge } from './components/enamel-badge';
import {
  SUBTLE_DARK_BUBBLE,
  SUBTLE_LIGHT_BUBBLE,
} from './components/soap-bubble/subtle-preset';
import {
  COMPARISON_POINTS,
  FORGE_PRODUCT,
  FORGE_SAVINGS,
  HABIT_PRODUCT,
  MALOXIE_PRODUCTS,
  PRODUCT_FILTERS,
  STANDALONE_PRODUCTS,
  STANDALONE_TOTAL_VALUE,
  formatPrice,
  type MaloxieProduct,
  type ProductCategory,
} from './data/content';
import {
  generateOrderId,
  getOwnedProductIds,
  hasAccessToProduct,
  loadAccount,
  loadBag,
  loadOrders,
  saveAccount,
  saveBag,
  saveOrders,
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
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const [replaySignal, setReplaySignal] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [activeProduct, setActiveProduct] = useState<MaloxieProduct | null>(null);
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

  const ownedIds = useMemo(
    () => getOwnedProductIds(orders, account?.email),
    [orders, account?.email]
  );
  const ownsForge = ownedIds.has('forge');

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

  // Track scroll depth to transition smoothly from the pure forest opening to the editorial stone canvas.
  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;
      const viewport = window.innerHeight || 1;
      setScrolled(y > viewport * 0.48);
      setScrollProgress(Math.min(1, Math.max(0, y / (viewport * 0.9))));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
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
    setIsPaused(false);
    setReplaySignal((prev) => prev + 1);
    setMode('intro');
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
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
      const product = MALOXIE_PRODUCTS.find((p) => p.id === productId);
      if (!product) return;

      if (hasAccessToProduct(productId, ownedIds)) {
        setActiveProduct(null);
        setLibraryOpen(true);
        return;
      }

      setBagIds((prev) => {
        if (prev.includes(productId)) return prev;
        // Adding Maloxie Forge replaces any individual standalone apps already in the bag.
        if (productId === 'forge') return ['forge'];
        // If Forge is already in the bag, keep Forge instead of double-charging.
        if (prev.includes('forge')) return prev;
        return [...prev, productId];
      });
      setBagStep('bag');
      showToast(`${product.name} added to your bag`);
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
        setActiveProduct(null);
        setLibraryOpen(true);
        return;
      }

      setBagIds((prev) => {
        if (productId === 'forge') return ['forge'];
        if (prev.includes('forge')) return prev;
        return prev.includes(productId) ? prev : [...prev, productId];
      });

      setActiveProduct(null);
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
      .map((id) => MALOXIE_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is MaloxieProduct => Boolean(p))
      .map((product) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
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

  const pendingBagProducts = bagIds
    .map((id) => MALOXIE_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is MaloxieProduct => Boolean(p));
  const pendingSummary =
    pendingBagProducts.length > 0
      ? `${pendingBagProducts.map((p) => p.shortName).join(', ')} · ${formatPrice(
          pendingBagProducts.reduce((sum, p) => sum + p.price, 0)
        )}`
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
  const habitOwned = hasAccessToProduct(HABIT_PRODUCT.id, ownedIds);
  const habitInBag = bagIds.includes(HABIT_PRODUCT.id);

  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-ink">
      {/* Persistent full-bleed 1080p video intro and seamless ambient alpine forest background */}
      <VideoStage
        mode={mode}
        isMuted={isMuted}
        isPaused={isPaused}
        scrollProgress={scrollProgress}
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

              <AmbientControls
                isMuted={isMuted}
                isPaused={isPaused}
                onToggleMute={handleToggleMute}
                onTogglePause={handleTogglePause}
              />
            </div>
          </section>

          {/* Main editorial mist-stone website canvas revealed on scroll */}
          <div className="relative bg-canvas/94 backdrop-blur-[2px]">
            {/* Monumental Editorial Masthead Band */}
            <section
              id="explore"
              className="scroll-mt-20 mx-auto w-full max-w-7xl px-6 pb-16 pt-24 sm:px-10 sm:pb-20 sm:pt-32"
            >
              {/* Full-width serif masthead */}
              <div className="space-y-2 pb-12 sm:pb-16">
                <p className="font-display text-[clamp(4rem,13vw,11.5rem)] font-normal leading-[0.86] tracking-[0.06em] text-forest uppercase select-none">
                  Maloxie
                </p>
                <p className="pl-1 font-sans text-xs font-medium tracking-[0.42em] uppercase text-muted sm:text-sm">
                  Personal Suite
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 border-t border-line pt-12 lg:grid-cols-12 lg:items-end lg:gap-10">
                {/* Left: Editorial headline */}
                <div className="lg:col-span-7 space-y-6">
                  <h1 className="font-display text-[clamp(2.5rem,4.8vw,4.25rem)] font-normal leading-[1.04] tracking-tight text-forest uppercase text-balance">
                    Build a calmer tomorrow
                  </h1>
                  <p className="max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
                    Six focused apps crafted for daily habits, body progress, study planning, meals, and workouts—available individually, or united inside Maloxie Forge. Browse freely; sign in only when you buy.
                  </p>
                </div>

                {/* Right: Quiet numbered kicker + actions */}
                <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-5">
                  <div className="space-y-1.5 lg:text-right">
                    <span className="block font-mono text-[11px] tabular-nums text-muted">
                      01
                    </span>
                    <p className="font-sans text-[11px] font-medium tracking-[0.16em] uppercase text-ink/75">
                      Habits · Body · Study · Meals · Workout · Forge
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-5">
                    <SoapBubbleButton
                      type="button"
                      onClick={() => document.getElementById('apps')?.scrollIntoView({ behavior: 'smooth' })}
                      {...SUBTLE_LIGHT_BUBBLE}
                      tint="rgba(20, 25, 22, 0.05)"
                      className="group min-h-[48px] gap-4 whitespace-nowrap text-xs font-medium tracking-[0.1em] uppercase text-forest"
                      style={{ padding: '6px 8px 6px 24px', color: '#141916' }}
                    >
                      <span>Shop all 6 apps</span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-forest/20 bg-white/45">
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </SoapBubbleButton>
                    <a
                      href="#forge"
                      className="inline-flex min-h-[44px] items-center whitespace-nowrap text-xs font-medium tracking-[0.08em] uppercase text-forest underline underline-offset-8 decoration-forest/30 transition-colors hover:decoration-forest tabular-nums"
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
                  onSelectProduct={(product) => setActiveProduct(product)}
                />
              </div>
            </section>

            {/* 3-Column Editorial Pillar Strip + Circular ALL APPS arrow button */}
            <section
              id="about"
              className="scroll-mt-24 bg-surface border-y border-line"
            >
              <div className="mx-auto grid w-full max-w-7xl grid-cols-1 divide-y divide-line px-6 sm:px-10 md:grid-cols-12 md:divide-y-0 md:divide-x">
                {COMPARISON_POINTS.map((point) => (
                  <div
                    key={point.index}
                    className="space-y-4 py-10 md:col-span-3 md:px-7 md:first:pl-0 md:py-14"
                  >
                    <span className="block font-mono text-[11px] tabular-nums text-muted/80">
                      {point.index}
                    </span>
                    <h2 className="font-sans text-xs font-semibold tracking-[0.1em] uppercase text-forest">
                      {point.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted">
                      {point.summary}
                    </p>
                  </div>
                ))}

                <div className="flex flex-col items-start justify-center gap-3 py-10 md:col-span-3 md:items-center md:py-14">
                  <a
                    href="#apps"
                    aria-label="Scroll to all six Maloxie apps"
                    className="group inline-flex h-20 w-20 items-center justify-center rounded-full bg-canvas-soft text-forest transition-colors hover:bg-forest hover:text-surface"
                  >
                    <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>
                  <span className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-forest">
                    All apps
                  </span>
                </div>
              </div>
            </section>

            {/* Featured Flagship Spotlight: Maloxie Forge (Deep alpine charcoal panel) */}
            <section
              id="forge"
              className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-24"
            >
              <div className="rounded-3xl bg-forest p-7 text-surface shadow-[0_28px_70px_rgba(20,25,22,0.18)] sm:p-10 lg:p-14">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
                  {/* Left: Flagship Icon + Serif Overview + Price & CTA */}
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
                        <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/65">
                          Flagship · All 5 apps in one
                        </p>
                        <h2 className="font-display text-4xl font-normal tracking-tight text-white uppercase sm:text-5xl text-balance">
                          {FORGE_PRODUCT.name}
                        </h2>
                        <div className="flex flex-wrap items-baseline gap-3 pt-1">
                          <span className="font-display text-3xl font-medium tabular-nums text-white">
                            {formatPrice(FORGE_PRODUCT.price)}
                          </span>
                          {FORGE_SAVINGS > 0 && (
                            <>
                              <span className="font-mono text-sm line-through tabular-nums text-white/45">
                                {formatPrice(STANDALONE_TOTAL_VALUE)}
                              </span>
                              <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-white/75">
                                Save {formatPrice(FORGE_SAVINGS)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="max-w-2xl text-[15px] leading-relaxed text-white/80 sm:text-base">
                      {FORGE_PRODUCT.description}
                    </p>

                    <ul className="grid grid-cols-1 gap-3 pt-1 text-sm sm:grid-cols-2">
                      {FORGE_PRODUCT.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-white/85" />
                          <span className="leading-snug text-white/78">{feature}</span>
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
                            className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-white/25 px-5 py-2 text-xs font-medium tracking-[0.08em] uppercase text-white transition-colors hover:border-white/55 hover:bg-white/10 cursor-pointer"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>{forgeInBag ? 'View bag' : 'Add to bag'}</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveProduct(FORGE_PRODUCT)}
                        className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap px-3 text-xs font-medium tracking-[0.08em] uppercase text-white/80 underline underline-offset-8 decoration-white/30 transition-colors hover:text-white hover:decoration-white cursor-pointer"
                      >
                        <span>View details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Right: Connected 5-App Visual Matrix with standalone value */}
                  <div className="lg:col-span-5 space-y-4 border-t border-white/15 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/60">
                        Included inside Forge
                      </p>
                      <span className="font-mono text-[11px] tabular-nums text-white/55">
                        {formatPrice(STANDALONE_TOTAL_VALUE)} value
                      </span>
                    </div>
                    <div className="divide-y divide-white/12">
                      {STANDALONE_PRODUCTS.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setActiveProduct(app)}
                          className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-white/[0.05] cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={app.icon}
                              alt={app.name}
                              className="h-10 w-10 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
                            />
                            <div className="min-w-0">
                              <p className="font-display text-lg font-medium text-white truncate">
                                {app.name}
                              </p>
                              <p className="text-xs text-white/68 truncate">
                                {app.tagline}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="font-mono text-xs tabular-nums text-white/65">
                              {formatPrice(app.price)}
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-white/65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Editorial Product Storefront Grid (Per-App Theme Palettes + Aligned Price Baselines) */}
            <section
              id="apps"
              className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24"
            >
              <div className="border-t border-line pt-16 space-y-12">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div className="space-y-2">
                    <h2 className="font-display text-4xl font-normal tracking-tight text-forest uppercase sm:text-5xl text-balance">
                      The collection
                    </h2>
                    <p className="max-w-lg text-sm leading-relaxed text-muted">
                      Each product is sold individually or together in Maloxie Forge. Add apps to your bag freely and sign in only at checkout.
                    </p>
                  </div>

                  {/* Clean filter tabs */}
                  <div
                    role="tablist"
                    aria-label="Filter Maloxie products"
                    className="inline-flex flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-1"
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
                              ? 'bg-forest text-surface'
                              : 'text-muted hover:text-forest'
                          }`}
                        >
                          {filter.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((product) => {
                    const { theme } = product;
                    const isOwned = hasAccessToProduct(product.id, ownedIds);
                    const inBag = bagIds.includes(product.id);

                    return (
                      <article
                        key={product.id}
                        className="group flex h-full flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(20,25,22,0.08)] sm:p-7"
                        style={{
                          backgroundColor: theme.softBg,
                          borderColor: theme.border,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="block w-full text-left space-y-6 cursor-pointer focus-visible:outline-offset-4"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <img
                              src={product.icon}
                              alt={`${product.name} icon`}
                              className="h-16 w-16 shrink-0 object-contain drop-shadow-[0_10px_20px_rgba(20,25,22,0.16)] transition-transform duration-200 group-hover:scale-105"
                            />
                            <div className="flex flex-col items-end gap-1">
                              <span
                                className="font-display text-2xl font-medium tabular-nums"
                                style={{ color: theme.primary }}
                              >
                                {formatPrice(product.price)}
                              </span>
                              <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-muted">
                                {product.priceLabel}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.06em] uppercase text-muted">
                              <span style={{ color: theme.primary }}>
                                {product.categoryLabel}
                              </span>
                              {!product.isFlagship && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>In Forge</span>
                                </>
                              )}
                              {isOwned && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className="inline-flex items-center gap-1 font-semibold"
                                    style={{ color: theme.primary }}
                                  >
                                    <Check className="h-3 w-3" />
                                    Owned
                                  </span>
                                </>
                              )}
                            </div>

                            <h3
                              className="font-display text-2xl font-medium tracking-tight sm:text-[26px] group-hover:underline underline-offset-4"
                              style={{ color: theme.primary }}
                            >
                              {product.name}
                            </h3>

                            <p className="text-sm leading-relaxed text-ink/78">
                              {product.summary}
                            </p>

                            {product.previewImage && (
                              <div className="pt-2">
                                <div
                                  className="aspect-[16/9] w-full overflow-hidden rounded-xl border bg-[#0e1017]"
                                  style={{ borderColor: theme.border }}
                                >
                                  <img
                                    src={product.previewImage}
                                    alt={`${product.name} preview`}
                                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </button>

                        <div
                          className="mt-8 flex items-center justify-between gap-3 border-t pt-4"
                          style={{ borderColor: theme.border }}
                        >
                          <button
                            type="button"
                            onClick={() => setActiveProduct(product)}
                            className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap text-xs font-medium tracking-wide uppercase transition-opacity hover:opacity-75 cursor-pointer"
                            style={{ color: theme.primary }}
                          >
                            <span>Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>

                          {isOwned ? (
                            <button
                              type="button"
                              onClick={() => setLibraryOpen(true)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border bg-surface/80 px-4 py-1.5 text-xs font-medium tracking-wide uppercase transition-colors hover:bg-surface cursor-pointer"
                              style={{ borderColor: theme.border, color: theme.primary }}
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Library</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                inBag ? handleOpenBag() : handleAddToBag(product.id)
                              }
                              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium tracking-wide uppercase transition-opacity hover:opacity-90 cursor-pointer"
                              style={{
                                backgroundColor: inBag ? 'transparent' : theme.primary,
                                color: inBag ? theme.primary : theme.onPrimary,
                                border: inBag ? `1px solid ${theme.primary}` : '1px solid transparent',
                              }}
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>{inBag ? 'In bag' : 'Add to bag'}</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Real App Showcase: Maloxie Habit Tracker */}
            <AppShowcase
              product={HABIT_PRODUCT}
              isOwned={habitOwned}
              inBag={habitInBag}
              onOpenDetails={(product) => setActiveProduct(product)}
              onBuyNow={handleBuyNow}
              onAddToBag={handleAddToBag}
              onOpenBag={handleOpenBag}
              onOpenLibrary={() => setLibraryOpen(true)}
            />

            <ContactSection
              selectedProductId={contactProductId}
              onChangeProductId={setContactProductId}
            />
          </div>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-line bg-surface">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#top"
                className="font-display text-xl font-medium tracking-[0.14em] uppercase text-forest"
              >
                Maloxie
              </a>
              <span className="text-xs text-muted">
                © 2026 Maloxie. All rights reserved.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-7 text-xs font-medium tracking-wide uppercase text-muted">
              <a href="#forge" className="transition-colors hover:text-forest">
                Forge
              </a>
              <a href="#apps" className="transition-colors hover:text-forest">
                Apps
              </a>
              <a href="#about" className="transition-colors hover:text-forest">
                About
              </a>
              <a href="#contact" className="transition-colors hover:text-forest">
                Contact
              </a>
              <button
                type="button"
                onClick={handleReplayIntro}
                className="transition-colors hover:text-forest cursor-pointer"
              >
                Replay intro
              </button>
            </div>
          </div>
        </footer>
      </div>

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

      <ReaderDrawer
        product={activeProduct}
        isOwned={activeProductOwned}
        isViaForge={activeProductViaForge}
        inBag={activeProduct ? bagIds.includes(activeProduct.id) : false}
        ownsForge={ownsForge}
        onClose={() => setActiveProduct(null)}
        onSelectProduct={(product) => setActiveProduct(product)}
        onAddToBag={handleAddToBag}
        onBuyNow={handleBuyNow}
        onOpenBag={handleOpenBag}
        onOpenLibrary={() => {
          setActiveProduct(null);
          setLibraryOpen(true);
        }}
      />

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
        onInspectProduct={(product) => setActiveProduct(product)}
      />

      <LibraryDrawer
        open={libraryOpen}
        account={account}
        orders={orders}
        ownedIds={ownedIds}
        onClose={() => setLibraryOpen(false)}
        onSignOut={handleSignOut}
        onInspectProduct={(product) => setActiveProduct(product)}
      />

      <AuthModal
        open={authModalOpen}
        reason={authReason}
        pendingSummary={pendingSummary}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
