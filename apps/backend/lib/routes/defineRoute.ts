// ─────────────────────────────────────────────────────────────
// lib/routes/defineRoute.ts — Route factory
// ─────────────────────────────────────────────────────────────
// Wraps a controller with HTTP method validation.
// Files in api/v1 use this factory to keep route files declarative
// and let controllers focus on logic.
// ─────────────────────────────────────────────────────────────

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireMethod } from '../response.js';

export type RouteHandler = (
  req: VercelRequest,
  res: VercelResponse,
) => void | Promise<void>;

/**
 * Creates an exportable route handler with method validation.
 *
 * @param allowed Allowed HTTP method(s).
 * @param handler Controller function that produces the response.
 */
export function defineRoute(
  allowed: string | string[],
  handler: RouteHandler,
): (req: VercelRequest, res: VercelResponse) => Promise<void> {
  return async function route(
    req: VercelRequest,
    res: VercelResponse,
  ): Promise<void> {
    if (!requireMethod(req, res, allowed)) return;
    await handler(req, res);
  };
}
