import type { AppView } from '../types/capsule';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[var(--color-vault-border)] mt-20">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-lg text-[var(--color-ink-primary)] text-left transition-colors hover:text-[var(--color-accent-gold)] w-fit cursor-pointer"
          >
            TimeCapsule
          </button>
          <p className="text-xs text-[var(--color-ink-muted)]">
            A message today. A memory tomorrow.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-sm text-[var(--color-ink-secondary)]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[var(--color-ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', 'how-it-works')}
            className="hover:text-[var(--color-ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => onNavigate('capsules')}
            className="hover:text-[var(--color-ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            My Capsules
          </button>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="hover:text-[var(--color-ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Create Capsule
          </button>
        </nav>

        <p className="text-xs text-[var(--color-ink-muted)] whitespace-nowrap">
          © 2026 TimeCapsule
        </p>
      </div>
    </footer>
  );
}
