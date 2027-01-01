import { ArrowRight, ArrowUpRight, Lock } from 'lucide-react';
import { CATEGORY_DETAILS, VAULT_ASSETS, type CapsuleCategory } from '../types/capsule';
import { VaultImage } from './VaultImage';

interface LandingPageProps {
  onCreateCapsule: (category?: CapsuleCategory) => void;
  onExploreHowItWorks: () => void;
  onOpenVault: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Write your message',
    description:
      'Compose a thoughtful letter to your future self. Choose a title and assign a keepsake theme—from career goals to quiet everyday memories.',
  },
  {
    number: '02',
    title: 'Seal it with a future date',
    description:
      'Pick the exact day your capsule should reopen. Once saved, the contents stay sealed behind its scheduled unlock date.',
  },
  {
    number: '03',
    title: 'Return when it unlocks',
    description:
      'Follow the countdown inside your personal vault. When the day arrives, break the seal and read what you once wanted to remember.',
  },
] as const;

export function LandingPage({
  onCreateCapsule,
  onExploreHowItWorks,
  onOpenVault,
}: LandingPageProps) {
  return (
    <main>
      {/* Hero Section: Balanced 2-column split */}
      <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-20 md:px-10 md:pt-18 md:pb-28">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[var(--color-accent-gold)] tracking-wide">
              A message today. A memory tomorrow.
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.5rem,4.5vw,3.9rem)] leading-[1.08] font-medium tracking-tight text-[var(--color-ink-primary)]">
              TimeCapsule
            </h1>

            <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-[var(--color-ink-secondary)] md:text-[1.0625rem]">
              Write personal messages to your future self, seal them with an unlock date, and
              revisit your own words when time brings the moment back around.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onCreateCapsule()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-gold)] px-6 py-3 text-sm font-semibold text-[#0a0d1a] transition-colors duration-200 hover:bg-[var(--color-accent-gold-hover)] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>Create Your First Capsule</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreHowItWorks}
                className="inline-flex items-center justify-center rounded-lg border border-[var(--color-vault-border)] px-5 py-3 text-sm font-medium text-[var(--color-ink-primary)] transition-colors duration-200 hover:border-[var(--color-vault-border-strong)] hover:bg-white/[0.03] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                How It Works
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--color-ink-muted)]">
              <span>Digital memory vault</span>
              <span aria-hidden="true">·</span>
              <span>Future-dated locks</span>
              <span aria-hidden="true">·</span>
              <span>Six keepsake themes</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <figure className="vault-glass vault-glow-gold relative flex w-full flex-col overflow-hidden rounded-2xl">
              <VaultImage
                src={VAULT_ASSETS.heroCapsule}
                alt="Smoked glass and brushed brass digital time capsule sealed with a warm amber light ring"
                className="aspect-[4/3] w-full flex-1 lg:min-h-[440px]"
                imgClassName="hover:scale-[1.02]"
                fallbackTitle="Locked Digital Capsule"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#080b16]/90 via-[#080b16]/45 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-6 pb-5 pt-10">
                <div>
                  <p className="font-display text-lg text-[var(--color-ink-primary)]">
                    Letter to My Future Self
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
                    <span>Personal Growth</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Unlocks Jan 1, 2030</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent-gold)] whitespace-nowrap shrink-0">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sealed</span>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* How It Works: Asymmetric editorial layout */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1200px] border-t border-[var(--color-vault-border)] px-6 py-20 md:px-10 md:py-24"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch lg:gap-16">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-medium text-[var(--color-ink-primary)]">
                How It Works
              </h2>
              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-[var(--color-ink-secondary)]">
                Every capsule follows a quiet, deliberate ritual—crafted to keep your words out of
                sight until the right day arrives.
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-2xl vault-glass vault-glow-violet">
              <VaultImage
                src={VAULT_ASSETS.sealedEnvelope}
                alt="Matte midnight-navy archival envelope sealed with an antique champagne-gold wax seal"
                className="aspect-[16/9] w-full"
                fallbackTitle="Wax-Sealed Keepsake Envelope"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <ol className="divide-y divide-[var(--color-vault-border)] border-y border-[var(--color-vault-border)]">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <li key={step.number} className="py-8 first:pt-7 last:pb-7">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                    <span className="font-mono text-sm tabular-nums text-[var(--color-accent-gold)] sm:col-span-2">
                      {step.number}.
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="font-display text-xl font-medium text-[var(--color-ink-primary)]">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 max-w-[58ch] text-sm leading-relaxed text-[var(--color-ink-secondary)] md:text-[0.95rem]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Keepsake Categories */}
      <section
        id="categories"
        className="mx-auto max-w-[1200px] border-t border-[var(--color-vault-border)] px-6 py-20 md:px-10 md:py-24"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-medium text-[var(--color-ink-primary)]">
              Six Keepsake Themes
            </h2>
            <p className="mt-3 max-w-[54ch] text-base text-[var(--color-ink-secondary)]">
              Organize every letter around the chapter of life you want to revisit.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenVault}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-accent-gold)] transition-colors hover:text-[var(--color-accent-gold-hover)] w-fit whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open My Capsules</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--color-vault-border)] bg-[var(--color-vault-border)] md:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_DETAILS.map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => onCreateCapsule(category.name)}
              className="group flex flex-col justify-between bg-[#0c1020]/90 p-7 text-left transition-colors duration-200 hover:bg-[#141830] cursor-pointer focus-visible:z-10"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-lg font-medium text-[var(--color-ink-primary)] transition-colors group-hover:text-[var(--color-accent-gold)]">
                    {category.name}
                  </h3>
                  <ArrowUpRight
                    className="w-4 h-4 text-[var(--color-ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent-gold)] shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  {category.description}
                </p>
              </div>
              <p className="mt-6 text-xs leading-relaxed text-[var(--color-ink-muted)] italic">
                “{category.examplePrompt}”
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Atmospheric Closing Section */}
      <section className="mx-auto max-w-[1200px] px-6 py-10 md:px-10">
        <div className="relative overflow-hidden rounded-2xl border border-[var(--color-vault-border)] vault-glow-violet">
          <VaultImage
            src={VAULT_ASSETS.emptyVault}
            alt="Serene glass memory capsule resting in a deep indigo alcove glowing with warm light"
            className="absolute inset-0 h-full w-full"
            imgClassName="opacity-55 scale-[1.03]"
            fallbackTitle="Digital Memory Vault"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#080b16]/94 via-[#0d1024]/82 to-[#080b16]/72"
          />

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 px-8 py-14 md:flex-row md:items-center md:px-14 md:py-16">
            <div className="max-w-xl">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.4rem)] leading-tight font-medium text-[var(--color-ink-primary)]">
                Your future memories start here.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                Take five quiet minutes today to leave a perspective only you can write.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCreateCapsule()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-gold)] px-6 py-3 text-sm font-semibold text-[#0a0d1a] transition-colors duration-200 hover:bg-[var(--color-accent-gold-hover)] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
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
