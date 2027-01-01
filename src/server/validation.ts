import { CAPSULE_CATEGORIES, type CapsuleCategory, type CapsuleFilter } from '../types/capsule.ts';
import { HttpError } from './errors.ts';

export const TITLE_MAX_LENGTH = 120;
export const MESSAGE_MAX_LENGTH = 5000;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Strict ISO-8601 timestamp with explicit UTC designator (Z) or signed offset (±HH:MM)
const STRICT_ISO_TZ_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|([+-])(\d{2}):(\d{2}))$/;

export interface ValidatedCapsuleInput {
  title: string;
  message: string;
  category: CapsuleCategory;
  unlockAt: Date;
}

export function assertValidUuid(rawId: unknown): string {
  if (typeof rawId !== 'string' || !UUID_REGEX.test(rawId.trim())) {
    throw new HttpError(400, 'Invalid capsule identifier.');
  }
  return rawId.trim().toLowerCase();
}

export function parseStatusFilter(rawStatus: unknown): CapsuleFilter {
  if (rawStatus === undefined || rawStatus === null || rawStatus === '') {
    return 'all';
  }
  if (rawStatus === 'all' || rawStatus === 'locked' || rawStatus === 'unlocked') {
    return rawStatus;
  }
  throw new HttpError(400, 'Invalid status filter. Use all, locked, or unlocked.');
}

/**
 * Strictly parses an ISO-8601 timestamp carrying an explicit UTC offset (Z or ±HH:MM).
 * Rejects rollover calendar dates (e.g. Feb 30), out-of-range offsets (e.g. +25:00),
 * and ambiguous timezone-less strings.
 */
export function parseStrictUtcTimestamp(raw: string): Date | null {
  const match = STRICT_ISO_TZ_REGEX.exec(raw.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : 0;
  const ms = match[7] ? Number(match[7].padEnd(3, '0')) : 0;
  const tzSign = match[9];
  const tzHours = match[10] ? Number(match[10]) : 0;
  const tzMinutes = match[11] ? Number(match[11]) : 0;

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;
  if (hour > 23 || minute > 59 || second > 59) return null;
  if (tzSign && (tzHours > 14 || tzMinutes > 59 || (tzHours === 14 && tzMinutes > 0))) {
    return null;
  }

  // Verify the calendar day actually exists (reject Feb 30, Apr 31, non-leap Feb 29)
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return null;
  }

  const offsetMinutes = tzSign ? (tzSign === '+' ? 1 : -1) * (tzHours * 60 + tzMinutes) : 0;
  const utcMs =
    Date.UTC(year, month - 1, day, hour, minute, second, ms) - offsetMinutes * 60_000;

  const parsed = new Date(utcMs);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export function validateCreateCapsuleBody(
  body: unknown,
  serverNowMs: number = Date.now(),
): ValidatedCapsuleInput {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }

  const record = body as Record<string, unknown>;
  const details: Record<string, string> = {};

  const rawTitle = typeof record['title'] === 'string' ? record['title'].trim() : '';
  if (!rawTitle) {
    details['title'] = 'Please enter a title for your capsule.';
  } else if (rawTitle.includes('\u0000')) {
    details['title'] = 'Title contains invalid characters.';
  } else if (rawTitle.length > TITLE_MAX_LENGTH) {
    details['title'] = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
  }

  const rawMessage = typeof record['message'] === 'string' ? record['message'].trim() : '';
  if (!rawMessage) {
    details['message'] = 'Please write a message to your future self.';
  } else if (rawMessage.includes('\u0000')) {
    details['message'] = 'Message contains invalid characters.';
  } else if (rawMessage.length > MESSAGE_MAX_LENGTH) {
    details['message'] = `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
  }

  const rawCategory = record['category'];
  let category: CapsuleCategory = 'Other';
  if (rawCategory === undefined || rawCategory === null || rawCategory === '') {
    category = 'Other';
  } else if (
    typeof rawCategory === 'string' &&
    (CAPSULE_CATEGORIES as readonly string[]).includes(rawCategory)
  ) {
    category = rawCategory as CapsuleCategory;
  } else {
    details['category'] = 'Please select a valid capsule category.';
  }

  const rawUnlockAt = record['unlockAt'];
  let unlockDate: Date | null = null;
  if (typeof rawUnlockAt !== 'string' || !rawUnlockAt.trim()) {
    details['unlockAt'] = 'Please select an unlock date and time.';
  } else {
    const parsed = parseStrictUtcTimestamp(rawUnlockAt);
    if (!parsed) {
      details['unlockAt'] =
        'Please provide a valid ISO-8601 timestamp with timezone (e.g. 2030-01-01T09:00:00Z).';
    } else if (parsed.getTime() <= serverNowMs) {
      details['unlockAt'] = 'Unlock date must be strictly in the future.';
    } else {
      unlockDate = parsed;
    }
  }

  if (Object.keys(details).length > 0 || !unlockDate) {
    throw new HttpError(400, 'Please correct the highlighted capsule fields.', details);
  }

  return {
    title: rawTitle,
    message: rawMessage,
    category,
    unlockAt: unlockDate,
  };
}
