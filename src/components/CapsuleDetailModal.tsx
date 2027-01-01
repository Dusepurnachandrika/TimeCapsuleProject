import { useEffect } from 'react';
import { AlertCircle, Loader2, Lock, LockOpen, Trash2, X } from 'lucide-react';
import { VAULT_ASSETS, type CapsuleRecord } from '../types/capsule';
import { formatDisplayDate, getCapsuleStatus, getCountdown } from '../utils/capsuleUtils';
import { VaultImage } from './VaultImage';

interface CapsuleDetailModalProps {
  capsule: CapsuleRecord | null;
  nowMs: number;
  isLoadingDetail?: boolean;
  detailError?: string | null;
  suppressEscape?: boolean;
  onRetryDetail?: () => void;
  onClose: () => void;
  onRequestDelete: (capsule: CapsuleRecord) => void;
}

export function CapsuleDetailModal({
  capsule,
  nowMs,
  isLoadingDetail = false,
  detailError = null,
  suppressEscape = false,
  onRetryDetail,
  onClose,
  onRequestDelete,
}: CapsuleDetailModalProps) {
  useEffect(() => {
    if (!capsule || suppressEscape) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [capsule, suppressEscape, onClose]);

  if (!capsule) {
    return null;
  }

  // Server status is authoritative; client countdown never unlocks a capsule with null message
  const clientStatus = getCapsuleStatus(capsule.unlockAt, nowMs);
  const isUnlockedWithContent =
    capsule.status === 'unlocked' && clientStatus === 'unlocked' && capsule.message !== null;
  const isLocked = capsule.status === 'locked' || clientStatus === 'locked';
  const countdown = getCountdown(capsule.unlockAt, nowMs);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050712]/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="capsule-detail-title"
      onClick={onClose}
    >
      <div
        className="capsule-reveal vault-glass vault-glow-gold relative my-8 w-full max-w-[700px] overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-44 sm:h-52">
          <VaultImage
            src={isLocked ? VAULT_ASSETS.heroCapsule : VAULT_ASSETS.sealedEnvelope}
            alt={
              isLocked
                ? 'Locked glass and brass time capsule protecting your sealed message'
                : 'Wax-sealed envelope opened to reveal your saved memory'
            }
            className="h-full w-full"
            imgClassName={isLocked ? 'opacity-80' : 'opacity-90'}
            fallbackTitle={isLocked ? 'Sealed Capsule' : 'Unlocked Capsule'}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0b0f20] via-[#0b0f20]/55 to-[#0b0f20]/25"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close capsule details"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#080b16]/75 text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-accent-gold)] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="absolute inset-x-0 bottom-0 px-6 pb-5 sm:px-9">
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
              <span className="text-[var(--color-ink-secondary)]">{capsule.category}</span>
            </div>
            <h2
              id="capsule-detail-title"
              className="mt-2 font-display text-[clamp(1.5rem,3vw,2.15rem)] leading-tight text-[var(--color-ink-primary)] break-words"
            >
              {capsule.title}
            </h2>
          </div>
        </div>

        <div className="px-6 py-7 sm:px-9 sm:py-8">
          <dl className="grid grid-cols-1 gap-4 pb-6 border-b border-[var(--color-vault-border)] sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[var(--color-ink-muted)]">Created</dt>
              <dd className="mt-1 font-mono text-xs tabular-nums text-[var(--color-ink-primary)]">
                {formatDisplayDate(capsule.createdAt, true)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-ink-muted)]">Unlocks</dt>
              <dd className="mt-1 font-mono text-xs tabular-nums text-[var(--color-ink-primary)]">
                {formatDisplayDate(capsule.unlockAt, true)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-ink-muted)]">Status</dt>
              <dd className="mt-1 text-xs font-medium text-[var(--color-ink-primary)]">
                {isLocked ? 'Sealed until unlock date' : 'Open and readable'}
              </dd>
            </div>
          </dl>

          {isLoadingDetail ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2
                className="w-6 h-6 animate-spin text-[var(--color-accent-gold)]"
                aria-hidden="true"
              />
              <p className="text-sm text-[var(--color-ink-secondary)]">Checking capsule seal…</p>
            </div>
          ) : detailError ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
              <AlertCircle className="w-6 h-6 text-[#f09a9a]" aria-hidden="true" />
              <p className="text-sm text-[#f09a9a]">{detailError}</p>
              {onRetryDetail && (
                <button
                  type="button"
                  onClick={onRetryDetail}
                  className="mt-2 inline-flex items-center justify-center rounded-lg border border-[var(--color-vault-border)] px-4 py-2 text-xs font-medium text-[var(--color-ink-primary)] hover:border-[var(--color-vault-border-strong)] cursor-pointer"
                >
                  Try again
                </button>
              )}
            </div>
          ) : isLocked ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(228,185,126,0.35)] bg-[rgba(228,185,126,0.08)] text-[var(--color-accent-gold)]">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl text-[var(--color-ink-primary)]">
                This capsule is still sealed
              </h3>
              <p className="mx-auto mt-2 max-w-[44ch] text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Your message stays hidden until {formatDisplayDate(capsule.unlockAt, true)}.
              </p>

              <div className="mt-7 grid grid-cols-4 gap-3 max-w-sm mx-auto">
                <div>
                  <p className="font-mono text-2xl font-medium tabular-nums text-[var(--color-accent-gold)]">
                    {countdown.days}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)]">Days</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-medium tabular-nums text-[var(--color-accent-gold)]">
                    {String(countdown.hours).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)]">Hours</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-medium tabular-nums text-[var(--color-accent-gold)]">
                    {String(countdown.minutes).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)]">Min</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-medium tabular-nums text-[var(--color-accent-gold)]">
                    {String(countdown.seconds).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)]">Sec</p>
                </div>
              </div>
            </div>
          ) : isUnlockedWithContent ? (
            <div className="capsule-unseal py-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--color-vault-border)]">
                <p className="text-xs text-[var(--color-ink-muted)]">Message from your past self</p>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a9e0c2]">
                  <LockOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unlocked and ready to read</span>
                </p>
              </div>
              <div className="mt-5 max-h-[340px] overflow-y-auto whitespace-pre-wrap font-display text-lg leading-relaxed text-[var(--color-ink-primary)]/95 break-words pr-1">
                {capsule.message}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Your capsule is ready to unlock. Select retry to retrieve the message from your
                vault.
              </p>
              {onRetryDetail && (
                <button
                  type="button"
                  onClick={onRetryDetail}
                  className="mt-4 inline-flex items-center justify-center rounded-lg bg-[var(--color-accent-gold)] px-5 py-2.5 text-sm font-semibold text-[#0a0d1a] hover:bg-[var(--color-accent-gold-hover)] cursor-pointer"
                >
                  Retrieve Message
                </button>
              )}
            </div>
          )}

          <div className="border-t border-[var(--color-vault-border)] pt-6 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onRequestDelete(capsule)}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgba(224,122,122,0.3)] px-4 py-2.5 text-sm font-medium text-[#f09a9a] transition-colors hover:border-[#e07a7a] hover:bg-[rgba(224,122,122,0.08)] whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Delete Capsule</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-[var(--color-vault-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
