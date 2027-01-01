import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  PencilLine,
} from 'lucide-react';
import {
  CAPSULE_CATEGORIES,
  CATEGORY_DETAILS,
  VAULT_ASSETS,
  type CapsuleCategory,
  type CapsuleDraft,
  type CapsuleValidationErrors,
} from '../types/capsule';
import {
  MESSAGE_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  formatDisplayDate,
  getPresetUnlockValue,
  getUserTimeZone,
  hasValidationErrors,
  toLocalDateTimeInput,
  validateCapsuleDraft,
} from '../utils/capsuleUtils';
import { VaultImage } from './VaultImage';

interface CreateCapsuleViewProps {
  initialCategory: CapsuleCategory;
  isSaving?: boolean;
  submitError?: string | null;
  serverFieldErrors?: CapsuleValidationErrors;
  onClearServerError?: (field?: keyof CapsuleValidationErrors) => void;
  onSelectCategory: (category: CapsuleCategory) => void;
  onSaveCapsule: (draft: CapsuleDraft) => Promise<void>;
  onBackHome: () => void;
  onOpenVault: () => void;
}

const UNLOCK_PRESETS = [
  { label: '1 Month', months: 1 },
  { label: '6 Months', months: 6 },
  { label: '1 Year', months: 12 },
  { label: '5 Years', months: 60 },
] as const;

export function CreateCapsuleView({
  initialCategory,
  isSaving = false,
  submitError = null,
  serverFieldErrors,
  onClearServerError,
  onSelectCategory,
  onSaveCapsule,
  onBackHome,
  onOpenVault,
}: CreateCapsuleViewProps) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [unlockAt, setUnlockAt] = useState(() => getPresetUnlockValue(12));
  const [touched, setTouched] = useState<{ title?: boolean; message?: boolean; unlockAt?: boolean }>(
    {},
  );
  const [errors, setErrors] = useState<CapsuleValidationErrors>({});
  const [mode, setMode] = useState<'compose' | 'preview'>('compose');
  const [showMessageInSidePreview, setShowMessageInSidePreview] = useState(false);

  const currentDraft: CapsuleDraft = {
    title,
    message,
    unlockAt,
    category: initialCategory,
  };

  const mergedErrors: CapsuleValidationErrors = {
    ...errors,
    ...serverFieldErrors,
  };

  const categoryInfo =
    CATEGORY_DETAILS.find((item) => item.name === initialCategory) ?? CATEGORY_DETAILS[0];

  const minUnlockInput = toLocalDateTimeInput(new Date(Date.now() + 60_000));

  const runFieldValidation = (nextDraft: CapsuleDraft, nextTouched = touched) => {
    const nextErrors = validateCapsuleDraft(nextDraft);
    const filtered: CapsuleValidationErrors = {};
    if (nextTouched.title && nextErrors.title) filtered.title = nextErrors.title;
    if (nextTouched.message && nextErrors.message) filtered.message = nextErrors.message;
    if (nextTouched.unlockAt && nextErrors.unlockAt) filtered.unlockAt = nextErrors.unlockAt;
    setErrors(filtered);
    return nextErrors;
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    onClearServerError?.('title');
    if (touched.title) {
      runFieldValidation({ ...currentDraft, title: value });
    }
  };

  const handleMessageChange = (value: string) => {
    setMessage(value);
    onClearServerError?.('message');
    if (touched.message) {
      runFieldValidation({ ...currentDraft, message: value });
    }
  };

  const handleUnlockChange = (value: string) => {
    setUnlockAt(value);
    onClearServerError?.('unlockAt');
    if (touched.unlockAt) {
      runFieldValidation({ ...currentDraft, unlockAt: value });
    }
  };

  const handleBlur = (field: 'title' | 'message' | 'unlockAt') => {
    const nextTouched = { ...touched, [field]: true };
    setTouched(nextTouched);
    runFieldValidation(currentDraft, nextTouched);
  };

  const handlePresetClick = (months: number) => {
    const nextValue = getPresetUnlockValue(months);
    setUnlockAt(nextValue);
    onClearServerError?.('unlockAt');
    const nextTouched = { ...touched, unlockAt: true };
    setTouched(nextTouched);
    runFieldValidation({ ...currentDraft, unlockAt: nextValue }, nextTouched);
  };

  const handlePreviewSubmit = (event: FormEvent) => {
    event.preventDefault();
    const allTouched = { title: true, message: true, unlockAt: true };
    setTouched(allTouched);
    const validationErrors = runFieldValidation(currentDraft, allTouched);
    if (!hasValidationErrors(validationErrors)) {
      setMode('preview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSaveDirectly = async () => {
    const allTouched = { title: true, message: true, unlockAt: true };
    setTouched(allTouched);
    const validationErrors = runFieldValidation(currentDraft, allTouched);
    if (!hasValidationErrors(validationErrors)) {
      await onSaveCapsule(currentDraft);
    } else {
      setMode('compose');
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10 md:px-10 md:py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between pb-8 border-b border-[var(--color-vault-border)]">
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
            {mode === 'compose' ? 'Create a Time Capsule' : 'Preview Your Capsule'}
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--color-ink-secondary)] md:text-base">
            {mode === 'compose'
              ? 'Write a note to your future self and choose the day it will reopen.'
              : 'Review your message and unlock schedule carefully before sealing it in your vault.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenVault}
          className="inline-flex items-center justify-center rounded-lg border border-[var(--color-vault-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          Go to My Capsules
        </button>
      </div>

      {mode === 'compose' ? (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Form Column */}
          <form
            noValidate
            onSubmit={handlePreviewSubmit}
            className="vault-glass rounded-2xl p-6 md:p-9 lg:col-span-7 flex flex-col gap-7"
          >
            {/* Title */}
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="capsule-title"
                  className="text-sm font-medium text-[var(--color-ink-primary)]"
                >
                  Capsule Title <span className="text-[var(--color-accent-gold)]">*</span>
                </label>
                <span className="font-mono text-xs tabular-nums text-[var(--color-ink-muted)]">
                  {title.trim().length}/{TITLE_MAX_LENGTH}
                </span>
              </div>
              <input
                id="capsule-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                onBlur={() => handleBlur('title')}
                maxLength={TITLE_MAX_LENGTH + 20}
                placeholder="e.g., Note to myself on my next birthday"
                aria-invalid={Boolean(mergedErrors.title)}
                aria-describedby={mergedErrors.title ? 'capsule-title-error' : undefined}
                className={`mt-2 w-full rounded-lg border bg-[#090d1c]/85 px-4 py-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)]/70 transition-colors focus:outline-none ${
                  mergedErrors.title
                    ? 'border-[#e07a7a] focus:border-[#e07a7a]'
                    : 'border-[var(--color-vault-border)] focus:border-[var(--color-accent-gold)]'
                }`}
              />
              {mergedErrors.title && (
                <p
                  id="capsule-title-error"
                  role="alert"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#f09a9a]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{mergedErrors.title}</span>
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <p className="text-sm font-medium text-[var(--color-ink-primary)]">Category</p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Capsule category">
                {CAPSULE_CATEGORIES.map((category) => {
                  const isSelected = category === initialCategory;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => onSelectCategory(category)}
                      aria-pressed={isSelected}
                      className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                        isSelected
                          ? 'bg-[var(--color-accent-gold)] text-[#0a0d1a]'
                          : 'border border-[var(--color-vault-border)] bg-transparent text-[var(--color-ink-secondary)] hover:border-[var(--color-vault-border-strong)] hover:text-[var(--color-ink-primary)]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs italic text-[var(--color-ink-muted)]">
                Prompt: “{categoryInfo.examplePrompt}”
              </p>
            </div>

            {/* Message */}
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="capsule-message"
                  className="text-sm font-medium text-[var(--color-ink-primary)]"
                >
                  Your Message <span className="text-[var(--color-accent-gold)]">*</span>
                </label>
                <span className="font-mono text-xs tabular-nums text-[var(--color-ink-muted)]">
                  {message.trim().length}/{MESSAGE_MAX_LENGTH}
                </span>
              </div>
              <textarea
                id="capsule-message"
                value={message}
                onChange={(e) => handleMessageChange(e.target.value)}
                onBlur={() => handleBlur('message')}
                rows={7}
                placeholder="Write honestly to the person you will be when this capsule opens..."
                aria-invalid={Boolean(mergedErrors.message)}
                aria-describedby={mergedErrors.message ? 'capsule-message-error' : undefined}
                className={`mt-2 w-full resize-y rounded-lg border bg-[#090d1c]/85 px-4 py-3 text-sm leading-relaxed text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)]/70 transition-colors focus:outline-none ${
                  mergedErrors.message
                    ? 'border-[#e07a7a] focus:border-[#e07a7a]'
                    : 'border-[var(--color-vault-border)] focus:border-[var(--color-accent-gold)]'
                }`}
              />
              {mergedErrors.message && (
                <p
                  id="capsule-message-error"
                  role="alert"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#f09a9a]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{mergedErrors.message}</span>
                </p>
              )}
            </div>

            {/* Unlock Date */}
            <div>
              <label
                htmlFor="capsule-unlock-date"
                className="text-sm font-medium text-[var(--color-ink-primary)]"
              >
                Unlock Date &amp; Time <span className="text-[var(--color-accent-gold)]">*</span>
              </label>
              <div className="mt-2 flex flex-col gap-3">
                <input
                  id="capsule-unlock-date"
                  type="datetime-local"
                  value={unlockAt}
                  min={minUnlockInput}
                  onChange={(e) => handleUnlockChange(e.target.value)}
                  onBlur={() => handleBlur('unlockAt')}
                  aria-invalid={Boolean(mergedErrors.unlockAt)}
                  aria-describedby={mergedErrors.unlockAt ? 'capsule-unlock-error' : 'capsule-unlock-hint'}
                  className={`w-full rounded-lg border bg-[#090d1c]/85 px-4 py-3 font-mono text-sm tabular-nums text-[var(--color-ink-primary)] transition-colors focus:outline-none ${
                    mergedErrors.unlockAt
                      ? 'border-[#e07a7a] focus:border-[#e07a7a]'
                      : 'border-[var(--color-vault-border)] focus:border-[var(--color-accent-gold)]'
                  }`}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[var(--color-ink-muted)] mr-1">Quick select:</span>
                  {UNLOCK_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePresetClick(preset.months)}
                      className="rounded-md border border-[var(--color-vault-border)] px-3 py-1.5 text-xs text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-vault-border-strong)] hover:text-[var(--color-ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      +{preset.label}
                    </button>
                  ))}
                </div>
              </div>
              {mergedErrors.unlockAt ? (
                <p
                  id="capsule-unlock-error"
                  role="alert"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#f09a9a]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{mergedErrors.unlockAt}</span>
                </p>
              ) : (
                <p id="capsule-unlock-hint" className="mt-2 text-xs text-[var(--color-ink-muted)]">
                  Shown in {getUserTimeZone()} and stored securely in UTC. Your message remains
                  sealed until the server clock reaches this moment.
                </p>
              )}
            </div>

            {submitError && (
              <p
                role="alert"
                className="inline-flex items-center gap-2 rounded-lg border border-[rgba(224,122,122,0.35)] bg-[rgba(224,122,122,0.08)] px-4 py-3 text-sm text-[#f09a9a]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </p>
            )}

            {/* Actions */}
            <div className="border-t border-[var(--color-vault-border)] pt-6 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-gold)] px-6 py-3 text-sm font-semibold text-[#0a0d1a] transition-colors hover:bg-[var(--color-accent-gold-hover)] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>Preview Capsule</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveDirectly()}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-vault-border)] px-5 py-3 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{isSaving ? 'Sealing…' : 'Seal & Save Now'}</span>
              </button>
            </div>
          </form>

          {/* Live Capsule Side Preview */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="vault-glass vault-glow-violet overflow-hidden rounded-2xl">
              <div className="relative aspect-[16/9]">
                <VaultImage
                  src={VAULT_ASSETS.sealedEnvelope}
                  alt="Wax-sealed archival envelope representing your upcoming time capsule"
                  className="h-full w-full"
                  fallbackTitle="Capsule Preview"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0b0f20] via-[#0b0f20]/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 px-6 pb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent-gold)]">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live Preview · Will Lock on Save</span>
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-7">
                <h2 className="font-display text-2xl leading-snug text-[var(--color-ink-primary)] break-words">
                  {title.trim() || 'Untitled Capsule'}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)]">
                  <span>{initialCategory}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {unlockAt ? formatDisplayDate(unlockAt, true) : 'No unlock date selected'}
                    </span>
                  </span>
                </div>

                <div className="mt-6 border-t border-[var(--color-vault-border)] pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
                      Message Draft
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowMessageInSidePreview((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs text-[var(--color-accent-gold)] hover:text-[var(--color-accent-gold-hover)] cursor-pointer"
                    >
                      {showMessageInSidePreview ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Hide draft</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Peek draft</span>
                        </>
                      )}
                    </button>
                  </div>

                  {showMessageInSidePreview ? (
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-ink-secondary)] max-h-48 overflow-y-auto">
                      {message.trim() || 'Your personal message will appear here as you write.'}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
                      Hidden in sealed view. Once saved, this message will remain locked until its
                      scheduled unlock date.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        /* Full Seal Preview Mode */
        <section className="capsule-reveal mx-auto mt-10 max-w-[760px] vault-glass vault-glow-gold overflow-hidden rounded-2xl">
          <div className="relative h-48 md:h-56">
            <VaultImage
              src={VAULT_ASSETS.sealedEnvelope}
              alt="Archival envelope with antique wax seal ready to be locked"
              className="h-full w-full"
              fallbackTitle="Sealed Letter Preview"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0b0f20] via-[#0b0f20]/50 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 px-7 pb-5 md:px-10">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-accent-gold)]">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ready to Seal</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{initialCategory}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Unlocks {formatDisplayDate(unlockAt, true)}
                </span>
              </div>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-tight text-[var(--color-ink-primary)] break-words">
                {title.trim()}
              </h2>
            </div>
          </div>

          <div className="px-7 py-8 md:px-10 md:py-10">
            <p className="text-xs text-[var(--color-ink-muted)]">Message inside this capsule</p>
            <div className="mt-4 whitespace-pre-wrap font-display text-lg leading-relaxed text-[var(--color-ink-primary)]/95 break-words">
              {message.trim()}
            </div>

            {submitError && (
              <p
                role="alert"
                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[rgba(224,122,122,0.35)] bg-[rgba(224,122,122,0.08)] px-4 py-3 text-sm text-[#f09a9a]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </p>
            )}

            <div className="mt-10 border-t border-[var(--color-vault-border)] pt-6 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setMode('compose')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-vault-border)] px-5 py-3 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:border-[var(--color-vault-border-strong)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <PencilLine className="w-4 h-4" aria-hidden="true" />
                <span>Edit Capsule</span>
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveDirectly()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-gold)] px-6 py-3 text-sm font-semibold text-[#0a0d1a] transition-colors hover:bg-[var(--color-accent-gold-hover)] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isSaving ? 'Sealing…' : 'Seal & Save Capsule'}</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
