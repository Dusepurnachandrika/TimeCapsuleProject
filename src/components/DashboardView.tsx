import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Lock,
  LockOpen,
  LogOut,
  Trash2,
} from 'lucide-react';
import {
  VAULT_ASSETS,
  type CapsuleFilter,
  type CapsuleRecord,
} from '../types/capsule';
import { formatDisplayDate, getCapsuleStatus, getCountdown } from '../utils/capsuleUtils';
import { VaultImage } from './VaultImage';

interface DashboardViewProps {
  capsules: CapsuleRecord[];
  nowMs: number;
  isLoading: boolean;
  error: string | null;
  userEmail: string | null;
  onRetry: () => void;
  onSignOut: () => void;
  onCreateCapsule: () => void;
  onBackHome: () => void;
  onSelectCapsule: (capsule: CapsuleRecord) => void;
  onRequestDelete: (capsule: CapsuleRecord) => void;
}

export function DashboardView({
  capsules,
  nowMs,
  isLoading,
  error,
  userEmail,
  onRetry,
  onSignOut,
  onCreateCapsule,
  onBackHome,
  onSelectCapsule,
  onRequestDelete,
}: DashboardViewProps) {
  const [filter, setFilter] = useState<CapsuleFilter>('all');

  const isCapsuleLocked = (capsule: CapsuleRecord) =>
    capsule.status === 'locked' || getCapsuleStatus(capsule.unlockAt, nowMs) === 'locked';

  const lockedCapsules = capsules.filter(isCapsuleLocked);
  const unlockedCapsules = capsules.filter((c) => !isCapsuleLocked(c));

  const filteredCapsules =
    filter === 'locked'
      ? lockedCapsules
      : filter === 'unlocked'
        ? unlockedCapsules
        : capsules;

  const filterTabs: { id: CapsuleFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: capsules.length },
    { id: 'locked', label: 'Locked', count: lockedCapsules.length },
    { id: 'unlocked', label: 'Unlocked', count: unlockedCapsules.length },
  ];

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
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--color-ink-secondary)]">
            <span>Revisit unlocked letters and follow the countdown on sealed memories.</span>
            {userEmail && (
              <>
                <span className="text-[var(--color-ink-muted)]" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-[var(--color-ink-muted)]">{userEmail}</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent-gold)] hover:text-[var(--color-accent-gold-hover)] cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </>
            )}
          </div>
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

      {/* Summary metrics strip (unboxed tabular numerals) */}
      <div className="grid grid-cols-3 gap-3 sm:gap-6 py-8 border-b border-[var(--color-vault-border)]">
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">Total Capsules</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[var(--color-ink-primary)]">
            {isLoading ? '—' : capsules.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">Locked</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[var(--color-accent-gold)]">
            {isLoading ? '—' : lockedCapsules.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">Unlocked</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[#a9e0c2]">
            {isLoading ? '—' : unlockedCapsules.length}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[rgba(224,122,122,0.35)] bg-[rgba(224,122,122,0.08)] px-5 py-4 text-sm text-[#f09a9a]"
        >
          <div className="inline-flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg border border-[rgba(224,122,122,0.4)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-ink-primary)] hover:bg-[rgba(224,122,122,0.12)] whitespace-nowrap cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2" aria-busy="true">
          {[0, 1].map((skeleton) => (
            <div
              key={skeleton}
              className="vault-glass rounded-2xl p-6 md:p-7 animate-pulse"
              aria-hidden="true"
            >
              <div className="h-3 w-32 rounded bg-white/10" />
              <div className="mt-4 h-6 w-3/4 rounded bg-white/10" />
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="h-8 rounded bg-white/5" />
                <div className="h-8 rounded bg-white/5" />
              </div>
              <div className="mt-6 h-10 w-32 rounded-lg bg-white/10" />
            </div>
          ))}
        </section>
      ) : capsules.length === 0 && !error ? (
        /* Friendly Empty State */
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
      ) : capsules.length > 0 ? (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter capsules by status"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--color-vault-border)] bg-[#0c1022]/85 p-1"
            >
              {filterTabs.map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                      isActive
                        ? 'bg-[var(--color-accent-gold)] text-[#0a0d1a]'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="ml-1.5 font-mono tabular-nums opacity-80">{tab.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredCapsules.length === 0 ? (
            <div className="mt-8 vault-glass rounded-2xl px-8 py-14 text-center">
              <p className="font-display text-xl text-[var(--color-ink-primary)]">
                No {filter} capsules right now.
              </p>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                {filter === 'unlocked'
                  ? 'Your sealed capsules will appear here once their unlock date arrives.'
                  : 'All of your capsules are currently unlocked and ready to read.'}
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-6 inline-flex items-center justify-center rounded-lg border border-[var(--color-vault-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] cursor-pointer min-h-[42px]"
              >
                Show All Capsules
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredCapsules.map((capsule) => {
                const isLocked = isCapsuleLocked(capsule);
                const countdown = getCountdown(capsule.unlockAt, nowMs);

                return (
                  <article
                    key={capsule.id}
                    className="vault-glass flex flex-col justify-between rounded-2xl p-6 md:p-7 transition-colors duration-200 hover:border-[var(--color-vault-border-strong)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                          {isLocked ? (
                            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-accent-gold)]">
                              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Locked</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#a9e0c2]">
                              <LockOpen className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Unlocked</span>
                            </span>
                          )}
                          <span className="text-[var(--color-ink-muted)]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[var(--color-ink-secondary)]">
                            {capsule.category}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRequestDelete(capsule)}
                          aria-label={`Delete ${capsule.title}`}
                          className="rounded-lg p-2 text-[var(--color-ink-muted)] transition-colors hover:bg-[rgba(224,122,122,0.1)] hover:text-[#f09a9a] cursor-pointer shrink-0 -mt-1.5 -mr-1.5"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <h2 className="mt-3 font-display text-xl leading-snug text-[var(--color-ink-primary)] break-words">
                        {capsule.title}
                      </h2>

                      <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <p className="text-[var(--color-ink-muted)]">Created</p>
                          <p className="mt-1 font-mono tabular-nums text-[var(--color-ink-secondary)]">
                            {formatDisplayDate(capsule.createdAt)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[var(--color-ink-muted)]">Unlocks</p>
                          <p className="mt-1 font-mono tabular-nums text-[var(--color-ink-primary)]">
                            {formatDisplayDate(capsule.unlockAt, true)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[var(--color-vault-border)]">
                        {isLocked ? (
                          <div className="flex items-center justify-between gap-4 text-xs">
                            <span className="text-[var(--color-ink-muted)]">
                              Message sealed until unlock
                            </span>
                            <span className="font-mono tabular-nums text-[var(--color-accent-gold)] whitespace-nowrap shrink-0">
                              {countdown.label}
                            </span>
                          </div>
                        ) : (
                          <p className="text-xs text-[#a9e0c2]">
                            The seal is ready to open. Select to read your message.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectCapsule(capsule)}
                        className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                          isLocked
                            ? 'border border-[var(--color-vault-border)] text-[var(--color-ink-primary)] hover:border-[var(--color-vault-border-strong)]'
                            : 'bg-[var(--color-accent-gold)] text-[#0a0d1a] font-semibold hover:bg-[var(--color-accent-gold-hover)]'
                        }`}
                      >
                        <span>{isLocked ? 'View Details' : 'Open Capsule'}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
}
