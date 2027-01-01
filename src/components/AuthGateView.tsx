import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { VAULT_ASSETS } from '../types/capsule.ts';
import { VaultImage } from './VaultImage.tsx';

interface AuthGateViewProps {
  heading: string;
  description: string;
  isSigningIn: boolean;
  error: string | null;
  onSignIn: () => void;
  onBackHome: () => void;
}

export function AuthGateView({
  heading,
  description,
  isSigningIn,
  error,
  onSignIn,
  onBackHome,
}: AuthGateViewProps) {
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

      <section className="vault-glass vault-glow-gold overflow-hidden rounded-2xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="relative lg:col-span-5 min-h-[240px]">
          <VaultImage
            src={VAULT_ASSETS.heroCapsule}
            alt="Sealed smoked-glass and brass time capsule resting inside your private vault"
            className="h-full w-full aspect-[4/3] lg:aspect-auto"
            fallbackTitle="Private Vault"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#0d1022]/70 hidden lg:block"
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center px-8 py-12 md:px-12">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(228,185,126,0.32)] bg-[rgba(228,185,126,0.08)] text-[var(--color-accent-gold)]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <h1 className="mt-5 font-display text-[clamp(1.75rem,3vw,2.35rem)] leading-tight font-medium text-[var(--color-ink-primary)]">
            {heading}
          </h1>

          <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {description}
          </p>

          {error && (
            <p
              role="alert"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[rgba(224,122,122,0.35)] bg-[rgba(224,122,122,0.08)] px-4 py-2.5 text-sm text-[#f09a9a]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={isSigningIn}
              onClick={onSignIn}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-gold)] px-6 py-3 text-sm font-semibold text-[#0a0d1a] transition-colors hover:bg-[var(--color-accent-gold-hover)] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <span>{isSigningIn ? 'Signing in…' : 'Sign in with Google'}</span>
            </button>
          </div>

          <p className="mt-5 text-xs text-[var(--color-ink-muted)]">
            Every capsule is saved privately to your account and kept sealed on the server until its
            unlock date.
          </p>
        </div>
      </section>
    </main>
  );
}
