import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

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
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-8 px-6 sm:px-10">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-forest whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          Maloxie
        </a>

        {/* Zone 2: Four concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-muted"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-forest underline-offset-8 hover:underline decoration-forest/60"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onReplayIntro}
            className="hidden md:inline-flex min-h-[40px] items-center whitespace-nowrap shrink-0 rounded-md bg-forest px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-hover cursor-pointer"
          >
            Replay intro
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-canvas text-forest md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <div className="border-b border-line bg-canvas md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-4"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center text-base font-medium text-ink transition-colors hover:text-forest"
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
              className="mt-3 inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-hover cursor-pointer"
            >
              Replay intro
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
