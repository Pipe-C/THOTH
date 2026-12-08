// ─────────────────────────────────────────────────────────────
// lib/services/serviceResult.ts — Typed service result
// ─────────────────────────────────────────────────────────────
// Allows services to return validation/business errors without
// coupling to Express/Vercel: controllers handle HTTP status mapping.
// ─────────────────────────────────────────────────────────────

import type { ErrorCodeType } from '../response.js';

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; code: ErrorCodeType; message: string };

/** Constructs a successful service result. */
export function success<T>(data: T): ServiceResult<T> {
  return { ok: true, data };
}

/** Constructs a business failure service result with suggested HTTP status. */
export function failure(
  status: number,
  code: ErrorCodeType,
  message: string,
): ServiceResult<never> {
  return { ok: false, status, code, message };
}
