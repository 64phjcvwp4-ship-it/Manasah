import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { AmbientControls, VideoStage } from './components/VideoStage';
import { ReaderDrawer } from './components/ReaderDrawer';
import { ContactSection } from './components/ContactSection';
import { AppShowcase } from './components/AppShowcase';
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

  // Track scroll depth to transition smoothly from the pure forest opening to the 70% white website.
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
                className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium tracking-wide text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] transition-colors hover:text-white whitespace-nowrap"
              >
                <span>Scroll to explore</span>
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

          {/* Main 70% subtle white & 20% forest green website canvas revealed on scroll */}
          <div className="relative bg-canvas/91 backdrop-blur-[2px]">
            {/* Intro / Overview */}
            <section
              id="explore"
              className="scroll-mt-20 mx-auto w-full max-w-7xl px-6 pb-16 pt-24 sm:px-10 sm:pb-24 sm:pt-32"
            >
              <div className="max-w-3xl space-y-6">
                <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[1.06] tracking-tight text-forest text-balance">
                  Six focused apps. One system.
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                  Track habits, body progress, study plans, meals, and workouts individually—or unify all five inside Maloxie Forge.
                </p>

                {/* Quick interactive row of the 6 real Maloxie app icons */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {MALOXIE_PRODUCTS.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      title={product.name}
                      aria-label={`Inspect ${product.name}`}
                      className="group flex flex-col items-center gap-1.5 rounded-xl p-1.5 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <img
                        src={product.icon}
                        alt={product.name}
                        className="h-12 w-12 object-contain drop-shadow-[0_6px_14px_rgba(22,36,27,0.16)] transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14"
                      />
                      <span
                        className="text-[11px] font-semibold transition-colors"
                        style={{ color: product.theme.primary }}
                      >
                        {product.shortName}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <a
                    href="#forge"
                    className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-hover"
                  >
                    Explore Maloxie Forge
                  </a>
                  <a
                    href="#apps"
                    className="inline-flex min-h-[44px] items-center whitespace-nowrap text-sm font-medium text-forest underline underline-offset-8 decoration-forest/35 transition-colors hover:decoration-forest"
                  >
                    Browse all 6 apps
                  </a>
                </div>
              </div>
            </section>

            {/* Flagship Spotlight: Maloxie Forge (20% Deep Forest Green anchor) */}
            <section
              id="forge"
              className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-12 sm:px-10 sm:py-16"
            >
              <div className="rounded-2xl bg-forest p-7 text-white shadow-[0_24px_60px_rgba(22,56,38,0.18)] sm:p-10 lg:p-12">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
                  {/* Left: Flagship Icon + Overview */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="flex items-center gap-5">
                      <img
                        src={FORGE_PRODUCT.icon}
                        alt="Maloxie Forge icon"
                        className="h-20 w-20 shrink-0 object-contain drop-shadow-[0_14px_30px_rgba(0,0,0,0.4)] sm:h-24 sm:w-24"
                      />
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-white/75">
                          Flagship suite · All 5 apps in one
                        </p>
                        <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl text-balance">
                          {FORGE_PRODUCT.name}
                        </h2>
                      </div>
                    </div>

                    <p className="max-w-2xl text-base leading-relaxed text-white/85 sm:text-[17px]">
                      {FORGE_PRODUCT.description}
                    </p>

                    <ul className="grid grid-cols-1 gap-3 pt-1 text-sm sm:grid-cols-2">
                      {FORGE_PRODUCT.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-white/90" />
                          <span className="leading-snug text-white/82">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center gap-4 pt-3">
                      <button
                        type="button"
                        onClick={() => handleRequestAccess(FORGE_PRODUCT.id)}
                        className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md bg-white px-6 py-2.5 text-sm font-semibold text-forest transition-colors hover:bg-forest-soft cursor-pointer"
                      >
                        Join Forge waitlist
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveProduct(FORGE_PRODUCT)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-md border border-white/30 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-white/10 cursor-pointer"
                      >
                        <span>View details</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Right: Connected 5-App Visual Matrix */}
                  <div className="lg:col-span-5 space-y-4 border-t border-white/15 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                    <p className="text-xs font-medium text-white/70">
                      Everything included inside Forge
                    </p>
                    <div className="divide-y divide-white/12">
                      {STANDALONE_PRODUCTS.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setActiveProduct(app)}
                          className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-white/[0.06] cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={app.icon}
                              alt={app.name}
                              className="h-10 w-10 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
                            />
                            <div className="min-w-0">
                              <p className="font-display text-sm font-semibold text-white truncate">
                                {app.name}
                              </p>
                              <p className="text-xs text-white/72 truncate">
                                {app.tagline}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-white/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* All 6 Products Showcase with Per-App Theme Palettes */}
            <section
              id="apps"
              className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-24"
            >
              <div className="border-t border-line pt-16 space-y-10">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div className="space-y-2">
                    <h2 className="font-display text-3xl font-semibold tracking-tight text-forest sm:text-4xl text-balance">
                      The Maloxie lineup
                    </h2>
                    <p className="max-w-lg text-sm leading-relaxed text-muted">
                      Each app carries its own visual identity. Select any card to explore its features and join its waitlist.
                    </p>
                  </div>

                  {/* Interactive filter tabs */}
                  <div
                    role="tablist"
                    aria-label="Filter Maloxie products"
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-line bg-canvas-soft p-1"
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
                          className={`min-h-[36px] whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-forest text-white'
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
                  {filteredProducts.map((product) => {
                    const { theme } = product;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="group flex h-full flex-col justify-between rounded-xl border p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(22,36,27,0.08)] cursor-pointer sm:p-7"
                        style={{
                          backgroundColor: theme.softBg,
                          borderColor: theme.border,
                        }}
                      >
                        <div className="space-y-5">
                          <div className="flex items-start justify-between gap-4">
                            <img
                              src={product.icon}
                              alt={`${product.name} icon`}
                              className="h-16 w-16 shrink-0 object-contain drop-shadow-[0_8px_18px_rgba(22,36,27,0.16)] transition-transform duration-200 group-hover:scale-105"
                            />
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              style={{ color: theme.primary }}
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                              <span className="font-semibold" style={{ color: theme.primary }}>
                                {product.categoryLabel}
                              </span>
                              {!product.isFlagship && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Also in Forge</span>
                                </>
                              )}
                            </div>

                            <h3
                              className="font-display text-xl font-semibold tracking-tight"
                              style={{ color: theme.primary }}
                            >
                              {product.name}
                            </h3>

                            <p className="text-sm leading-relaxed text-ink/80">
                              {product.summary}
                            </p>

                            {product.previewImage && (
                              <div className="pt-2">
                                <div
                                  className="aspect-[16/9] w-full overflow-hidden rounded-lg border bg-[#0e1017]"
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
                          className="mt-8 flex items-center justify-between border-t pt-4 text-xs font-medium"
                          style={{ borderColor: theme.border }}
                        >
                          <span style={{ color: theme.primary }}>
                            Explore {product.shortName}
                          </span>
                          <span className="tabular-nums text-muted">
                            {product.highlights[0].value}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Real App Showcase: Maloxie Habit Tracker (themed in its violet-indigo palette) */}
            <AppShowcase
              product={HABIT_PRODUCT}
              onOpenDetails={(product) => setActiveProduct(product)}
              onRequestAccess={handleRequestAccess}
            />

            {/* About / Standalone vs Forge */}
            <section
              id="about"
              className="scroll-mt-24 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-24"
            >
              <div className="grid grid-cols-1 gap-12 border-t border-line pt-16 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5 space-y-5">
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-forest sm:text-4xl text-balance">
                    Focused alone. Effortless together.
                  </h2>
                  <p className="text-[15px] leading-relaxed text-muted">
                    Every Maloxie tool starts with a single daily need—building a habit, logging a lift, planning meals, tracking body change, or protecting study time. When you want the full picture in one place, Maloxie Forge connects them seamlessly.
                  </p>
                </div>

                <div className="lg:col-span-7 divide-y divide-line">
                  {COMPARISON_POINTS.map((point) => (
                    <div
                      key={point.index}
                      className="grid grid-cols-1 gap-2 py-7 first:pt-0 sm:grid-cols-12 sm:gap-6"
                    >
                      <span className="font-mono text-xs tabular-nums font-medium text-forest sm:col-span-2 pt-1">
                        {point.index}
                      </span>
                      <div className="sm:col-span-10 space-y-2">
                        <h3 className="font-display text-xl font-semibold text-ink">
                          {point.title}
                        </h3>
                        <p className="max-w-xl text-[15px] leading-relaxed text-muted">
                          {point.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <ContactSection
              selectedProductId={waitlistProductId}
              onChangeProductId={setWaitlistProductId}
            />
          </div>
        </main>

        {/* Quiet Forest Green Footer */}
        <footer className="bg-forest text-white">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#top"
                className="font-display text-lg font-bold tracking-tight text-white"
              >
                Maloxie
              </a>
              <span className="text-xs text-white/75">
                © 2026 Maloxie. All rights reserved.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-white/80">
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

      <ReaderDrawer
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onSelectProduct={(product) => setActiveProduct(product)}
        onRequestAccess={handleRequestAccess}
      />
    </div>
  );
}
