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

const NAV_LINKS = [
  { label: 'Forge', href: '#forge' },
  { label: 'Apps', href: '#apps' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({
  scrolled,
  bagCount,
  account,
  onReplayIntro,
  onOpenBag,
  onOpenAccount,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-out ${
        scrolled
          ? 'opacity-100 translate-y-0 border-b border-white/[0.09] bg-[#050506]/82 backdrop-blur-xl pointer-events-auto'
          : 'opacity-0 -translate-y-2 border-b border-transparent bg-transparent pointer-events-none'
      }`}
    >
      <div className="mx-auto grid h-[74px] w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 sm:px-10">
        {/* Left: Navigation links (desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wide text-white/65"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white underline-offset-8 hover:underline decoration-white/40"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="md:hidden" />

        {/* Center: Refined editorial serif wordmark */}
        <a
          href="#top"
          className="font-display text-lg sm:text-xl font-semibold tracking-[0.06em] text-white uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 text-center"
        >
          Maloxie
        </a>

        {/* Right: Quiet account trigger + Bag button (desktop) & menu trigger (mobile) */}
        <div className="flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={account ? 'Open your library' : 'Sign in to your library'}
            className="hidden md:inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap shrink-0 px-2 text-xs font-medium text-white/70 transition-colors hover:text-white cursor-pointer"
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

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.06] text-white md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <div className="border-b border-white/[0.09] bg-[#070709]/95 backdrop-blur-xl md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-5"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center font-display text-2xl font-medium text-white/85 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.09] pt-4">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAccount();
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-xs font-semibold tracking-wider uppercase text-[#08080a] transition-opacity hover:opacity-90 cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                <span>{account ? 'Library' : 'Sign in'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onReplayIntro();
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/[0.16] bg-white/[0.06] px-4 py-2 text-xs font-medium tracking-wider uppercase text-white transition-colors hover:bg-white/[0.12] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay intro</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
