// ─────────────────────────────────────────────────────────────
// lib/config.ts — TOTH configuration constants
// ─────────────────────────────────────────────────────────────
// Single source of truth for values shared across routes,
// controllers, services, and repositories. Prevents "magic strings"
// repeated across the codebase (e.g. LLM model id or vector search
// pagination limits).
// ─────────────────────────────────────────────────────────────

/** API version embedded in every response. */
export const API_VERSION = 'v1' as const;

/** Id of the Groq model (OpenAI GPT-OSS) used by the LLM layer. */
export const LLM_MODEL_ID = 'openai/gpt-oss-120b';

/** Default number of institutional chunks retrieved by RAG. */
export const DEFAULT_TOP_K = 5;

/** Maximum limit for the `topK` parameter in the vector search endpoint. */
export const MAX_TOP_K = 20;

/** Maximum regeneration attempts for the anti-cliché filter. */
export const MAX_REGENERATION_ATTEMPTS = 2;
