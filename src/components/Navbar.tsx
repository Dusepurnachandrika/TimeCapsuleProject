import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types/capsule';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Navbar({ activeView, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (view: AppView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-vault-border)] bg-[#080b16]/82 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4 md:px-10">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-display text-xl font-medium tracking-tight text-[var(--color-ink-primary)] transition-colors hover:text-[var(--color-accent-gold)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded"
        >
          TimeCapsule
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--color-ink-secondary)]"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            aria-current={activeView === 'home' ? 'page' : undefined}
            className={`relative py-1 transition-colors hover:text-[var(--color-ink-primary)] whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'home' ? 'text-[var(--color-ink-primary)]' : ''
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'how-it-works')}
            className="py-1 transition-colors hover:text-[var(--color-ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'categories')}
            className="py-1 transition-colors hover:text-[var(--color-ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('capsules')}
            aria-current={activeView === 'capsules' ? 'page' : undefined}
            className={`relative py-1 transition-colors hover:text-[var(--color-ink-primary)] whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'capsules'
                ? 'text-[var(--color-ink-primary)] underline underline-offset-8 decoration-[var(--color-accent-gold)]'
                : ''
            }`}
          >
            My Capsules
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('create')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[var(--color-accent-gold)] px-4 py-2 text-sm font-semibold text-[#0a0d1a] transition-colors duration-200 hover:bg-[var(--color-accent-gold-hover)] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Create Capsule
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-[var(--color-vault-border)] p-2.5 text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] min-h-[44px] min-w-[44px] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[var(--color-vault-border)] bg-[#0b0e1d]/95 px-6 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="w-full text-left py-3 text-sm font-medium text-[var(--color-ink-primary)] border-b border-[var(--color-vault-border)] cursor-pointer min-h-[44px]"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'how-it-works')}
            className="w-full text-left py-3 text-sm font-medium text-[var(--color-ink-secondary)] border-b border-[var(--color-vault-border)] cursor-pointer min-h-[44px]"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'categories')}
            className="w-full text-left py-3 text-sm font-medium text-[var(--color-ink-secondary)] border-b border-[var(--color-vault-border)] cursor-pointer min-h-[44px]"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('capsules')}
            className="w-full text-left py-3 text-sm font-medium text-[var(--color-ink-secondary)] cursor-pointer min-h-[44px]"
          >
            My Capsules
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('create')}
            className="mt-3 w-full inline-flex items-center justify-center rounded-lg bg-[var(--color-accent-gold)] px-4 py-3 text-sm font-semibold text-[#0a0d1a] transition-colors hover:bg-[var(--color-accent-gold-hover)] cursor-pointer min-h-[44px]"
          >
            Create Capsule
          </button>
        </nav>
      )}
    </header>
  );
}
