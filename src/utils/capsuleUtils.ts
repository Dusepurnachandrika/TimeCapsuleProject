import {
  CAPSULE_CATEGORIES,
  type CapsuleCategory,
  type CapsuleDraft,
  type CapsuleStatus,
  type CapsuleValidationErrors,
} from '../types/capsule';

export const TITLE_MAX_LENGTH = 120;
export const MESSAGE_MAX_LENGTH = 5000;

export function getCapsuleStatus(unlockAtIso: string, syncedNowMs: number): CapsuleStatus {
  const unlockMs = Date.parse(unlockAtIso);
  if (Number.isNaN(unlockMs)) {
    return 'locked';
  }
  return unlockMs <= syncedNowMs ? 'unlocked' : 'locked';
}

export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
}

export function getCountdown(unlockAtIso: string, syncedNowMs: number): CountdownParts {
  const unlockMs = Date.parse(unlockAtIso);
  if (Number.isNaN(unlockMs) || unlockMs <= syncedNowMs) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      label: 'Unlocking…',
    };
  }

  const totalSeconds = Math.ceil((unlockMs - syncedNowMs) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let label: string;
  if (days > 0) {
    label = `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    label = `${hours}h ${minutes}m ${seconds}s`;
  } else {
    label = `${minutes}m ${seconds}s`;
  }

  return {
    totalMs: unlockMs - syncedNowMs,
    days,
    hours,
    minutes,
    seconds,
    label,
  };
}

export function getUserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time';
  } catch {
    return 'Local time';
  }
}

export function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Converts a YYYY-MM-DDTHH:mm local datetime input string to a UTC ISO-8601 string,
 * respecting the browser's exact DST offset at that target date.
 */
export function localInputToUtcIso(localValue: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(localValue.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : 0;

  const localDate = new Date(year, month - 1, day, hour, minute, second, 0);
  if (
    Number.isNaN(localDate.getTime()) ||
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    return null;
  }

  return localDate.toISOString();
}

export function getPresetUnlockValue(monthsAhead: number, now: Date = new Date()): string {
  const target = new Date(now);
  target.setMonth(target.getMonth() + monthsAhead);
  target.setHours(9, 0, 0, 0);
  return toLocalDateTimeInput(target);
}

export function formatDisplayDate(isoOrLocal: string, includeTime = false): string {
  const parsed = new Date(isoOrLocal);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  if (!includeTime) {
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsed);
  }
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(parsed);
}

export function validateCapsuleDraft(
  draft: CapsuleDraft,
  syncedNowMs: number = Date.now(),
): CapsuleValidationErrors {
  const errors: CapsuleValidationErrors = {};

  const trimmedTitle = draft.title.trim();
  if (!trimmedTitle) {
    errors.title = 'Please enter a title for your capsule.';
  } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
  }

  const trimmedMessage = draft.message.trim();
  if (!trimmedMessage) {
    errors.message = 'Please write a message to your future self.';
  } else if (trimmedMessage.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
  }

  if (!draft.unlockAt || !draft.unlockAt.trim()) {
    errors.unlockAt = 'Please select an unlock date and time.';
  } else {
    const utcIso = localInputToUtcIso(draft.unlockAt);
    if (!utcIso) {
      errors.unlockAt = 'Please enter a valid unlock date and time.';
    } else if (Date.parse(utcIso) <= syncedNowMs) {
      errors.unlockAt = 'Unlock date must be strictly in the future.';
    }
  }

  return errors;
}

export function hasValidationErrors(errors: CapsuleValidationErrors): boolean {
  return Boolean(errors.title || errors.message || errors.unlockAt);
}

export function isValidCategory(value: unknown): value is CapsuleCategory {
  return typeof value === 'string' && (CAPSULE_CATEGORIES as readonly string[]).includes(value);
}
