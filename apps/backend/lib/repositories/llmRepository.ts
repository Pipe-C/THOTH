// ─────────────────────────────────────────────────────────────
// lib/repositories/llmRepository.ts — Language model access
// ─────────────────────────────────────────────────────────────
// Repository layer: isolates services from the Groq SDK.
// Services request "prompt completion" without knowing the provider.
// ─────────────────────────────────────────────────────────────

import {
  generateContent,
  pingGroq,
  type GroqGenerateParams,
  type GroqGenerateResult,
} from '../groq.js';

export type { GroqGenerateParams, GroqGenerateResult };

/**
 * Requests content generation from the model with prompt and context
 * already constructed.
 */
export async function complete(
  params: GroqGenerateParams,
): Promise<GroqGenerateResult> {
  return generateContent(params);
}

/** Checks that the LLM provider is accessible (used in health-check). */
export async function isReachable(): Promise<boolean> {
  return pingGroq();
}
