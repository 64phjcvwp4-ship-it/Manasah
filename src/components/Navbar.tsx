import { useEffect, useState } from 'react';
import { Menu, RotateCcw, X } from 'lucide-react';

interface NavbarProps {
  scrolled: boolean;
  onReplayIntro: () => void;
}

const NAV_LINKS = [
  { label: 'Forge', href: '#forge' },
  { label: 'Apps', href: '#apps' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ scrolled, onReplayIntro }: NavbarProps) {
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
          ? 'opacity-100 translate-y-0 border-b border-line bg-canvas/94 backdrop-blur-md pointer-events-auto'
          : 'opacity-0 -translate-y-2 border-b border-transparent bg-transparent pointer-events-none'
      }`}
    >
      <div className="mx-auto grid h-[74px] w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 sm:px-10">
        {/* Left: Navigation links (desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wide text-ink/80"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-forest underline-offset-8 hover:underline decoration-forest/50"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="md:hidden" />

        {/* Center: Refined editorial serif wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-medium tracking-[0.14em] text-forest uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 text-center"
        >
          Maloxie
        </a>

        {/* Right: Single circular dark action button (desktop) & menu trigger (mobile) */}
        <div className="flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onReplayIntro}
            title="Replay intro"
            aria-label="Replay intro"
            className="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest text-surface transition-colors hover:bg-forest-hover cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest text-surface md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <div className="border-b border-line bg-surface md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-5"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center font-display text-2xl font-medium text-ink transition-colors hover:text-forest"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onReplayIntro();
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-forest px-6 py-2.5 text-xs font-medium tracking-wider uppercase text-surface transition-colors hover:bg-forest-hover cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay intro</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
