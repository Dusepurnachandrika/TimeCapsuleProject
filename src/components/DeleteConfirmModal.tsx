import { useEffect } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import type { CapsuleRecord } from '../types/capsule';

interface DeleteConfirmModalProps {
  capsule: CapsuleRecord | null;
  isDeleting?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export function DeleteConfirmModal({
  capsule,
  isDeleting = false,
  error = null,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!capsule) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [capsule, isDeleting, onCancel]);

  if (!capsule) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050712]/80 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-capsule-heading"
      aria-describedby="delete-capsule-description"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        className="capsule-reveal vault-glass w-full max-w-[460px] rounded-2xl p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[rgba(224,122,122,0.35)] bg-[rgba(224,122,122,0.1)] text-[#f09a9a]">
            <Trash2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="rounded-lg p-2 text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ink-primary)] disabled:opacity-50 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="delete-capsule-heading"
          className="mt-5 font-display text-2xl font-medium text-[var(--color-ink-primary)]"
        >
          Delete this capsule?
        </h2>

        <p
          id="delete-capsule-description"
          className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]"
        >
          You are about to permanently remove{' '}
          <span className="font-medium text-[var(--color-ink-primary)]">“{capsule.title}”</span>.
          This action cannot be undone.
        </p>

        {error && (
          <p role="alert" className="mt-4 text-xs text-[#f09a9a]">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-lg border border-[var(--color-vault-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirm(capsule.id)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#c95656] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d86464] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
          >
            {isDeleting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{isDeleting ? 'Deleting…' : 'Delete Capsule'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
