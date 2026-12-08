// ─────────────────────────────────────────────────────────────
// lib/repositories/documentRepository.ts — Document store access
// ─────────────────────────────────────────────────────────────
// Repository layer: isolates services from Supabase (pgvector)
// client details. If the vector engine changes later, only
// this file is rewritten.
// ─────────────────────────────────────────────────────────────

import {
  searchDocuments,
  pingSupabase,
  SIMILARITY_THRESHOLD,
} from '../supabase.js';
import type { VectorSearchResult } from '../types.js';

/** Re-exports similarity threshold so the SDK is not leaked to services. */
export { SIMILARITY_THRESHOLD };

/**
 * Retrieves institutional chunks most similar to `query`.
 *
 * @param query User query text.
 * @param topK  Maximum number of chunks to retrieve.
 */
export async function findSimilarChunks(
  query: string,
  topK: number,
): Promise<VectorSearchResult[]> {
  return searchDocuments(query, topK);
}

/** Checks that the vector database is accessible (used in health-check). */
export async function isReachable(): Promise<boolean> {
  return pingSupabase();
}
