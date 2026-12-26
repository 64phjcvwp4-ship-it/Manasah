import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { AmbientControls, VideoStage } from './components/VideoStage';
import { ReaderDrawer } from './components/ReaderDrawer';
import { ContactSection } from './components/ContactSection';
import { AppShowcase } from './components/AppShowcase';
import { AppArcCarousel } from './components/AppArcCarousel';
import { SoapBubbleButton } from './components/soap-bubble';
import { EnamelBadge } from './components/enamel-badge';
import {
  SUBTLE_DARK_BUBBLE,
  SUBTLE_LIGHT_BUBBLE,
} from './components/soap-bubble/subtle-preset';
import {
  COMPARISON_POINTS,
  FORGE_PRODUCT,
  HABIT_PRODUCT,
  MALOXIE_PRODUCTS,
  PRODUCT_FILTERS,
  STANDALONE_PRODUCTS,
  type MaloxieProduct,
  type ProductCategory,
} from './data/content';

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
  const [waitlistProductId, setWaitlistProductId] = useState<string>('forge');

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
    } else if (!activeProduct) {
      document.body.style.overflow = '';
    }
  }, [mode, activeProduct]);

  const handleIntroComplete = useCallback(() => {
    setMode('ambient');
  }, []);

  const handleSkipIntro = useCallback(() => {
    setMode('ambient');
  }, []);

  const handleReplayIntro = useCallback(() => {
    setActiveProduct(null);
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

  const handleRequestAccess = useCallback((productId: string) => {
    setWaitlistProductId(productId);
    setActiveProduct(null);
    window.setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  const filteredProducts = MALOXIE_PRODUCTS.filter((product) => {
    if (selectedCategory === 'all') return true;
    return product.category === selectedCategory;
  });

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
        <Navbar scrolled={scrolled} onReplayIntro={handleReplayIntro} />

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
              {/* Full-width serif masthead echoing Evora reference */}
              <div className="space-y-2 pb-12 sm:pb-16">
                <p className="font-display text-[clamp(4rem,13vw,11.5rem)] font-normal leading-[0.86] tracking-[0.06em] text-forest uppercase select-none">
                  Maloxie
                </p>
                <p className="pl-1 font-sans text-xs font-medium tracking-[0.42em] uppercase text-muted sm:text-sm">
                  Personal Suite
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 border-t border-line pt-12 lg:grid-cols-12 lg:items-end lg:gap-10">
                {/* Left: Editorial headline & signature capsule CTA */}
                <div className="lg:col-span-7 space-y-6">
                  <h1 className="font-display text-[clamp(2.5rem,4.8vw,4.25rem)] font-normal leading-[1.04] tracking-tight text-forest uppercase text-balance">
                    Build a calmer tomorrow
                  </h1>
                  <p className="max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
                    Six focused apps crafted for daily habits, body progress, study planning, meals, and workouts—individually, or united inside Maloxie Forge.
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
                      onClick={() => document.getElementById('forge')?.scrollIntoView({ behavior: 'smooth' })}
                      {...SUBTLE_LIGHT_BUBBLE}
                      tint="rgba(20, 25, 22, 0.05)"
                      className="group min-h-[48px] gap-4 whitespace-nowrap text-xs font-medium tracking-[0.1em] uppercase text-forest"
                      style={{ padding: '6px 8px 6px 24px', color: '#141916' }}
                    >
                      <span>Explore Forge</span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-forest/20 bg-white/45">
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </SoapBubbleButton>
                    <a
                      href="#apps"
                      className="inline-flex min-h-[44px] items-center whitespace-nowrap text-xs font-medium tracking-[0.08em] uppercase text-forest underline underline-offset-8 decoration-forest/30 transition-colors hover:decoration-forest"
                    >
                      View all 6 apps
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

            {/* 3-Column Editorial Pillar Strip + Circular ALL APPS arrow button (echoing reference) */}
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
                  {/* Left: Flagship Icon + Serif Overview */}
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

                    <div className="flex flex-wrap items-center gap-4 pt-3">
                      <SoapBubbleButton
                        type="button"
                        onClick={() => handleRequestAccess(FORGE_PRODUCT.id)}
                        {...SUBTLE_DARK_BUBBLE}
                        tint="rgba(255, 255, 255, 0.09)"
                        className="group min-h-[48px] gap-4 whitespace-nowrap text-xs font-medium tracking-[0.1em] uppercase text-white"
                        style={{ padding: '6px 8px 6px 24px', color: '#ffffff' }}
                      >
                        <span>Join Forge waitlist</span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/10">
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </SoapBubbleButton>

                      <button
                        type="button"
                        onClick={() => setActiveProduct(FORGE_PRODUCT)}
                        className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 px-6 py-2 text-xs font-medium tracking-[0.08em] uppercase text-white transition-colors hover:border-white/55 hover:bg-white/10 cursor-pointer"
                      >
                        <span>View details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Right: Connected 5-App Visual Matrix */}
                  <div className="lg:col-span-5 space-y-4 border-t border-white/15 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                    <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/60">
                      Included inside Forge
                    </p>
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
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-white/65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Editorial Product Lineup (Per-App Theme Palettes + Reference Card Aesthetic) */}
            <section
              id="apps"
              className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24"
            >
              <div className="border-t border-line pt-16 space-y-12">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div className="space-y-2">
                    <h2 className="font-display text-4xl font-normal tracking-tight text-forest uppercase sm:text-5xl text-balance">
                      Featured apps
                    </h2>
                    <p className="max-w-lg text-sm leading-relaxed text-muted">
                      Each app carries a subtle palette matching its own icon. Select any card to explore details or join its waitlist.
                    </p>
                  </div>

                  {/* Clean pill filter tabs */}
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

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((product, index) => {
                    const { theme } = product;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="group flex h-full flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(20,25,22,0.07)] cursor-pointer sm:p-7"
                        style={{
                          backgroundColor: theme.softBg,
                          borderColor: theme.border,
                        }}
                      >
                        <div className="space-y-6">
                          <div className="flex items-start justify-between gap-4">
                            <img
                              src={product.icon}
                              alt={`${product.name} icon`}
                              className="h-16 w-16 shrink-0 object-contain drop-shadow-[0_10px_20px_rgba(20,25,22,0.16)] transition-transform duration-200 group-hover:scale-105"
                            />
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              style={{ color: theme.primary }}
                            />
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
                            </div>

                            <h3
                              className="font-display text-2xl font-medium tracking-tight sm:text-[26px]"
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
                        </div>

                        <div
                          className="mt-8 flex items-center justify-between border-t pt-4"
                          style={{ borderColor: theme.border }}
                        >
                          <span
                            className="text-xs font-medium tracking-wide uppercase"
                            style={{ color: theme.primary }}
                          >
                            Explore {product.shortName}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-muted">
                            0{index + 1}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Real App Showcase: Maloxie Habit Tracker */}
            <AppShowcase
              product={HABIT_PRODUCT}
              onOpenDetails={(product) => setActiveProduct(product)}
              onRequestAccess={handleRequestAccess}
            />

            <ContactSection
              selectedProductId={waitlistProductId}
              onChangeProductId={setWaitlistProductId}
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

      <ReaderDrawer
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onSelectProduct={(product) => setActiveProduct(product)}
        onRequestAccess={handleRequestAccess}
      />
    </div>
  );
}
