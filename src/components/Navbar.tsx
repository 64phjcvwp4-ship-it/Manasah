import { useEffect, useState } from 'react';
import { Menu, RotateCcw, ShoppingBag, User, X } from 'lucide-react';
import type { UserAccount } from '../lib/store';

interface NavbarProps {
  scrolled: boolean;
  bagCount: number;
  account: UserAccount | null;
  onReplayIntro: () => void;
  onOpenBag: () => void;
  onOpenAccount: () => void;
}

const NAV_ITEMS = [
  { label: 'Forge', href: '#forge' },
  { label: 'Apps', href: '#apps' },
  { label: 'About', href: '#about' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
] as const;

const SECTION_IDS = ['forge', 'apps', 'about', 'faq', 'contact'] as const;

export function Navbar({
  scrolled,
  bagCount,
  account,
  onReplayIntro,
  onOpenBag,
  onOpenAccount,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('#forge');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track which major section is currently in view (rAF-throttled) to highlight the active link.
  useEffect(() => {
    let rafId = 0;
    const updateActive = () => {
      rafId = 0;
      if (window.scrollY < window.innerHeight * 0.3) return;
      const probe = window.innerHeight * 0.35;
      let current: string = '#forge';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe) {
          current = `#${id}`;
        }
      }
      setActiveHref((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActive);
    };
    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleLinkClick = (href?: string) => {
    setMenuOpen(false);
    if (href) setActiveHref(href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-out ${
        scrolled
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-3 pointer-events-none'
      }`}
    >
      {/* Desktop: Clean frosted obsidian header with single-line text links */}
      <div className="hidden border-b border-white/[0.08] bg-[#050506]/78 backdrop-blur-xl md:block">
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-8 px-6 sm:px-10">
          <a
            href="#top"
            className="font-display text-lg font-semibold tracking-[0.06em] text-white uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
          >
            Maloxie
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => handleLinkClick(item.href)}
                  className={`relative py-1 text-xs font-medium tracking-[0.06em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-white/58 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 -bottom-0.5 h-px bg-white transition-all duration-300 ease-out ${
                      isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={account ? 'Open your library' : 'Sign in to your library'}
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-white/[0.10] bg-[#0c0c10]/70 px-3.5 text-xs font-medium text-white/75 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            <User className="h-3.5 w-3.5" />
            <span>{account ? 'Library' : 'Sign in'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-white px-4 text-xs font-semibold text-[#08080a] shadow-[0_0_24px_rgba(255,255,255,0.16)] transition-colors hover:bg-white/90 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="tabular-nums">
              {bagCount > 0 ? `Bag (${bagCount})` : 'Bag'}
            </span>
          </button>
        </div>
        </div>
      </div>

      {/* Mobile: Compact glass header bar + slide-down menu */}
      <div className="border-b border-white/[0.09] bg-[#050506]/84 pt-[env(safe-area-inset-top)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex h-[64px] w-full items-center justify-between gap-3 px-4 sm:px-5">
          <a
            href="#top"
            className="font-display text-base font-semibold tracking-[0.06em] text-white uppercase whitespace-nowrap shrink-0"
          >
            Maloxie
          </a>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open shopping bag (${bagCount} items)`}
              className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-white px-3.5 text-xs font-semibold text-[#08080a] shadow-[0_0_18px_rgba(255,255,255,0.14)] cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                {bagCount > 0 ? `Bag (${bagCount})` : 'Bag'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.06] text-white cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-white/[0.09] bg-[#070709]/96 px-5 py-5 backdrop-blur-xl">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeHref === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => handleLinkClick(item.href)}
                    className={`flex min-h-[44px] items-center rounded-2xl px-4 font-display text-lg font-medium transition-colors ${
                      isActive
                        ? 'bg-white text-[#08080a]'
                        : 'text-white/80 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/[0.09] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAccount();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-2 text-[11px] font-semibold tracking-wider uppercase text-[#08080a] transition-opacity hover:opacity-90 cursor-pointer sm:gap-2 sm:px-4 sm:text-xs"
                >
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span>{account ? 'Library' : 'Sign in'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onReplayIntro();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.16] bg-white/[0.06] px-3 py-2 text-[11px] font-medium tracking-wider uppercase text-white transition-colors hover:bg-white/[0.12] cursor-pointer sm:gap-2 sm:px-4 sm:text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                  <span>Replay intro</span>
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
