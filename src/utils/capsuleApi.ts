import { authFetch } from '../lib/firebase.ts';
import type {
  CapsuleDraft,
  CapsuleFilter,
  CapsuleRecord,
  CapsuleValidationErrors,
} from '../types/capsule.ts';
import { localInputToUtcIso } from './capsuleUtils.ts';

/**
 * Only honor VITE_API_BASE_URL when it is a valid http(s) origin URL.
 * Otherwise fall back to same-origin relative /api/* requests so dev/preview never break.
 */
function resolveApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  if (!raw) {
    return '';
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    }
  } catch {
    // Ignore non-URL placeholder values and use same-origin /api/*
  }
  return '';
}

const API_BASE_URL = resolveApiBaseUrl();

function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export interface CapsuleListResponse {
  capsules: CapsuleRecord[];
  counts: {
    total: number;
    locked: number;
    unlocked: number;
  };
  serverTime: string;
}

export interface CapsuleSingleResponse {
  capsule: CapsuleRecord;
  serverTime: string;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly details?: CapsuleValidationErrors;

  constructor(status: number, message: string, details?: CapsuleValidationErrors) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.details = details;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      const data = (await response.json()) as {
        error?: string;
        details?: CapsuleValidationErrors;
      };
      return new ApiClientError(
        response.status,
        data.error || 'Something went wrong. Please try again.',
        data.details,
      );
    } catch {
      return new ApiClientError(response.status, 'Something went wrong. Please try again.');
    }
  }
  return new ApiClientError(
    response.status,
    'Unable to reach the TimeCapsule API. Please refresh and try again.',
  );
}

async function parseJsonSuccess<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new ApiClientError(
      502,
      'Received an unexpected response from the server. Please check API configuration and try again.',
    );
  }
  return (await response.json()) as T;
}

export async function fetchCapsules(status: CapsuleFilter = 'all'): Promise<CapsuleListResponse> {
  const query = status === 'all' ? '' : `?status=${encodeURIComponent(status)}`;
  const response = await authFetch(apiUrl(`/api/capsules${query}`));
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return parseJsonSuccess<CapsuleListResponse>(response);
}

export async function fetchCapsuleById(id: string): Promise<CapsuleSingleResponse> {
  const response = await authFetch(apiUrl(`/api/capsules/${encodeURIComponent(id)}`));
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return parseJsonSuccess<CapsuleSingleResponse>(response);
}

export async function createCapsule(draft: CapsuleDraft): Promise<CapsuleSingleResponse> {
  const unlockIso = localInputToUtcIso(draft.unlockAt);
  if (!unlockIso) {
    throw new ApiClientError(400, 'Please select a valid unlock date and time.', {
      unlockAt: 'Please enter a valid unlock date and time.',
    });
  }

  const response = await authFetch(apiUrl('/api/capsules'), {
    method: 'POST',
    body: JSON.stringify({
      title: draft.title,
      message: draft.message,
      category: draft.category,
      unlockAt: unlockIso,
    }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return parseJsonSuccess<CapsuleSingleResponse>(response);
}

export async function deleteCapsule(id: string): Promise<void> {
  const response = await authFetch(apiUrl(`/api/capsules/${encodeURIComponent(id)}`), {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
}
