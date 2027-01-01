import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import {
  CAPSULE_CATEGORIES,
  VAULT_ASSETS,
  type CapsuleCategory,
} from '../types/capsule';
import { VaultImage } from './VaultImage';

interface EmptyVaultViewProps {
  onCreateCapsule: () => void;
  onBackHome: () => void;
}

export function EmptyVaultView({ onCreateCapsule, onBackHome }: EmptyVaultViewProps) {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-12 md:px-10 md:py-16">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between pb-8 border-b border-[var(--color-vault-border)]">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ink-primary)] cursor-pointer mb-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Overview</span>
          </button>
          <h1 className="font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-tight font-medium text-[var(--color-ink-primary)]">
            My Capsules
          </h1>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Revisit unlocked letters and watch the countdown on sealed memories.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateCapsule}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-gold)] px-5 py-2.5 text-sm font-semibold text-[#0a0d1a] transition-colors hover:bg-[var(--color-accent-gold-hover)] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
        >
          <span>Create Capsule</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Vault Summary Strip (quiet unboxed tabular metrics) */}
      <div className="grid grid-cols-3 gap-6 py-8 border-b border-[var(--color-vault-border)]">
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">Total Capsules</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[var(--color-ink-primary)]">
            0
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">Locked</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[var(--color-ink-primary)]">
            0
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">Unlocked</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[var(--color-ink-primary)]">
            0
          </p>
        </div>
      </div>

      {/* Friendly Empty State */}
      <section className="mt-12 vault-glass rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="relative lg:col-span-6 min-h-[260px]">
          <VaultImage
            src={VAULT_ASSETS.emptyVault}
            alt="Illustration of an illuminated glass time capsule resting inside a deep navy alcove"
            className="h-full w-full aspect-[4/3] lg:aspect-auto"
            imgClassName="opacity-90"
            fallbackTitle="Your Memory Vault"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0d1022]/65 hidden lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1022]/65 via-transparent to-transparent lg:hidden"
          />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center px-8 py-12 md:px-12">
          <h2 className="font-display text-[clamp(1.6rem,2.5vw,2.2rem)] leading-tight font-medium text-[var(--color-ink-primary)]">
            Your future memories start here.
          </h2>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Your vault is waiting for its first sealed letter. Write a note for a future birthday,
            milestone, or quiet afternoon.
          </p>
          <div className="mt-8">
            <button
              type="button"
              onClick={onCreateCapsule}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-gold)] px-6 py-3 text-sm font-semibold text-[#0a0d1a] transition-colors hover:bg-[var(--color-accent-gold-hover)] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <span>Create Your First Capsule</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

interface CreateShellViewProps {
  initialCategory: CapsuleCategory;
  onSelectCategory: (category: CapsuleCategory) => void;
  onBackHome: () => void;
  onOpenVault: () => void;
}

export function CreateShellView({
  initialCategory,
  onSelectCategory,
  onBackHome,
  onOpenVault,
}: CreateShellViewProps) {
  return (
    <main className="mx-auto max-w-[960px] px-6 py-12 md:px-10 md:py-16">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ink-primary)] cursor-pointer mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Overview</span>
      </button>

      <div className="pb-8 border-b border-[var(--color-vault-border)]">
        <h1 className="font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-tight font-medium text-[var(--color-ink-primary)]">
          Create a Time Capsule
        </h1>
        <p className="mt-3 max-w-[56ch] text-base text-[var(--color-ink-secondary)]">
          Choose a keepsake theme below. Full message composition, live preview, validation, and
          saving arrive in the next milestone.
        </p>
      </div>

      <section className="mt-10 vault-glass rounded-2xl p-6 md:p-10">
        <div className="flex flex-col gap-8">
          <div>
            <p className="text-sm font-medium text-[var(--color-ink-primary)]">Selected Category</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {CAPSULE_CATEGORIES.map((category) => {
                const isSelected = category === initialCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                      isSelected
                        ? 'bg-[var(--color-accent-gold)] text-[#0a0d1a]'
                        : 'border border-[var(--color-vault-border)] text-[var(--color-ink-secondary)] hover:border-[var(--color-vault-border-strong)] hover:text-[var(--color-ink-primary)]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--color-vault-border)] pt-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[rgba(228,185,126,0.3)] bg-[rgba(228,185,126,0.08)] text-[var(--color-accent-gold)]">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-medium text-[var(--color-ink-primary)]">
                  Vault Composer Ready for Milestone 2
                </h2>
                <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                  Title, message editor, future unlock date picker, validation, and capsule preview
                  will be enabled once you approve Milestone 1.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenVault}
              className="inline-flex items-center justify-center rounded-lg border border-[var(--color-vault-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              View Empty Vault
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
