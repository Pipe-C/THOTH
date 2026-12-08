// ─────────────────────────────────────────────────────────────
// lib/services/vectorSearchService.ts — Vector search service
// ─────────────────────────────────────────────────────────────
// Orchestrates semantic search over institutional document store.
// ─────────────────────────────────────────────────────────────

import { findSimilarChunks } from '../repositories/documentRepository.js';
import type { VectorSearchResult } from '../types.js';

/**
 * Performs cosine similarity search and returns matching chunks.
 *
 * @param query Query text normalized by controller.
 * @param topK  Maximum number of results.
 */
export async function performVectorSearch(
  query: string,
  topK: number,
): Promise<VectorSearchResult[]> {
  return findSimilarChunks(query, topK);
}
