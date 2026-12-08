// ─────────────────────────────────────────────────────────────
// lib/services/healthService.ts — External service health status
// ─────────────────────────────────────────────────────────────
// Queries Supabase and Groq in parallel with a timeout and builds
// system health report consumed by the health-check endpoint.
// ─────────────────────────────────────────────────────────────

import { API_VERSION } from '../config.js';
import { isReachable as isDocumentStoreReachable } from '../repositories/documentRepository.js';
import { isReachable as isLlmReachable } from '../repositories/llmRepository.js';

const TIMEOUT_MS = 8_000;

export interface SystemHealth {
  status: 'healthy' | 'degraded';
  version: typeof API_VERSION;
  services: { supabase: boolean; groq: boolean };
  latencyMs: number;
  environment: string;
}

/** Executes ping with timeout limit to avoid hanging health-check. */
async function withTimeout(
  name: string,
  ping: () => Promise<boolean>,
): Promise<boolean> {
  const start = Date.now();
  let timeout: ReturnType<typeof setTimeout> | undefined;

  try {
    const result = await Promise.race([
      ping(),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error(`Timeout después de ${TIMEOUT_MS} ms`)),
          TIMEOUT_MS,
        );
      }),
    ]);

    console.log(`[Health] ${name}: ${Date.now() - start} ms`);
    return result;
  } catch (error) {
    console.error(
      `[Health] ${name}: ${Date.now() - start} ms`,
      error instanceof Error ? error.message : String(error),
    );
    return false;
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

/** Builds health report combining Supabase and Groq status. */
export async function getSystemHealth(): Promise<SystemHealth> {
  const startTime = Date.now();

  const [supabase, groq] = await Promise.all([
    withTimeout('Supabase', isDocumentStoreReachable),
    withTimeout('Groq', isLlmReachable),
  ]);

  const services = { supabase, groq };
  const allHealthy = Object.values(services).every(Boolean);

  return {
    status: allHealthy ? 'healthy' : 'degraded',
    version: API_VERSION,
    services,
    latencyMs: Date.now() - startTime,
    environment: process.env.NODE_ENV ?? 'development',
  };
}
