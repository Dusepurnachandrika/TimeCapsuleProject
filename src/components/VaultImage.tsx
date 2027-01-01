import { useState } from 'react';
import { Lock } from 'lucide-react';

interface VaultImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
}

export function VaultImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle = 'TimeCapsule Vault',
}: VaultImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#171330] via-[#0e1226] to-[#080b16] ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
        />
      ) : (
        <div
          className="flex flex-col items-center justify-center gap-3 w-full h-full p-8 text-center"
          role="img"
          aria-label={alt}
        >
          <div className="flex items-center justify-center w-12 h-12 rounded-full border border-[rgba(228,185,126,0.32)] bg-[rgba(228,185,126,0.08)] text-[var(--color-accent-gold)]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-display text-base text-[var(--color-ink-primary)]">
            {fallbackTitle}
          </span>
        </div>
      )}
    </div>
  );
}
