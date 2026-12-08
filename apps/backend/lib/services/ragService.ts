// ─────────────────────────────────────────────────────────────
// lib/services/ragService.ts — Hybrid RAG context resolution
// ─────────────────────────────────────────────────────────────
// Determines final context by combining institutional search
// (Supabase pgvector) with web search (Tavily) as fallback.
// Rule: web search never replaces institutional material.
// ─────────────────────────────────────────────────────────────

import { DEFAULT_TOP_K } from '../config.js';
import {
  findSimilarChunks,
  SIMILARITY_THRESHOLD,
} from '../repositories/documentRepository.js';
import type { ContextSource, VectorSearchResult } from '../types.js';

export interface HybridContextResult {
  institutionalContext: string;
  webContext: string;
  sourcesUsed: ContextSource[];
}

/**
 * Retrieves web context (Tavily) as complement. If API key is not
 * set or call fails, gracefully degrades to empty string.
 */
async function fetchWebContext(query: string): Promise<string> {
  const tavilyKey = process.env.TAVILY_API_KEY;
  if (!tavilyKey) return '';

  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tavilyKey}`,
      },
      body: JSON.stringify({
        query,
        search_depth: 'basic',
        max_results: 3,
        include_answer: true,
      }),
    });

    if (!response.ok) return '';

    const data = (await response.json()) as {
      answer?: string;
      results?: Array<{ content: string; url: string }>;
    };

    const parts: string[] = [];
    if (data.answer) parts.push(data.answer);
    if (data.results) {
      parts.push(...data.results.map((r) => `Fuente: ${r.url}\n${r.content}`));
    }
    return parts.join('\n\n');
  } catch {
    return '';
  }
}

/**
 * Determines whether web complement is needed: when relevant
 * institutional chunks are missing or the topic requires current events.
 */
function shouldFetchWebContext(
  prompt: string,
  hasHighQualityChunks: boolean,
): boolean {
  if (!hasHighQualityChunks) return true;
  const lower = prompt.toLowerCase();
  return (
    lower.includes('actual') ||
    lower.includes('reciente') ||
    lower.includes('hoy')
  );
}

/** Resolves combined institutional + web context for a prompt. */
export async function resolveHybridContext(
  prompt: string,
): Promise<HybridContextResult> {
  let institutionalContext = '';
  const sourcesUsed: ContextSource[] = [];

  let vectorResults: VectorSearchResult[] = [];
  try {
    vectorResults = await findSimilarChunks(prompt, DEFAULT_TOP_K);
  } catch (error) {
    console.warn(
      '[RAG] Búsqueda institucional no disponible; se continúa con web.',
      error instanceof Error ? error.message : String(error),
    );
  }

  const highQualityChunks = vectorResults.filter(
    (r) => r.similarity >= SIMILARITY_THRESHOLD,
  );

  if (highQualityChunks.length > 0) {
    institutionalContext = highQualityChunks
      .map(
        (chunk, i) =>
          `[Fragmento ${i + 1} — ${chunk.metadata.source}]\n${chunk.content}`,
      )
      .join('\n\n');
    sourcesUsed.push('institutional');
  }

  let webContext = '';
  if (shouldFetchWebContext(prompt, highQualityChunks.length > 0)) {
    webContext = await fetchWebContext(prompt);
    if (webContext) sourcesUsed.push('web');
  }

  if (sourcesUsed.length === 0) {
    sourcesUsed.push('none');
  }

  return { institutionalContext, webContext, sourcesUsed };
}
