// ─────────────────────────────────────────────────────────────
// lib/services/generationService.ts — Generation + anti-cliché filter
// ─────────────────────────────────────────────────────────────
// Invokes LLM via llmRepository and applies anti-cliché filter:
// if filler words are detected, retries generation with a correction
// prompt (deterministic logic with bounded attempts).
// See: COMPORTAMIENTO_DEL_ASISTENTE.md, sections 3 and 8.
// ─────────────────────────────────────────────────────────────

import { analyzeText, buildRegenerationPrompt } from '../antiClicheFilter.js';
import { MAX_REGENERATION_ATTEMPTS } from '../config.js';
import {
  complete,
  type GroqGenerateParams,
} from '../repositories/llmRepository.js';

/** Input parameters for quality generation pipeline. */
export type GenerationQualityParams = GroqGenerateParams;

export interface GenerationQualityResult {
  text: string;
  regenerated: boolean;
}

/**
 * Generates content and regenerates (up to maximum attempts) as
 * needed until it passes the anti-cliché filter.
 */
export async function generateWithQualityFilter(
  params: GenerationQualityParams,
): Promise<GenerationQualityResult> {
  if (params.antiClicheEnabled === false) {
    const result = await complete(params);
    return { text: result.text, regenerated: false };
  }

  let generatedText = '';
  let regenerated = false;
  let currentPrompt = params.prompt;

  for (let attempt = 0; attempt <= MAX_REGENERATION_ATTEMPTS; attempt++) {
    const result = await complete({ ...params, prompt: currentPrompt });

    generatedText = result.text;
    const filterResult = analyzeText(generatedText);

    if (filterResult.passed) break;

    if (attempt < MAX_REGENERATION_ATTEMPTS) {
      currentPrompt = buildRegenerationPrompt(
        generatedText,
        filterResult.detected,
      );
      regenerated = true;
    }
  }

  return { text: generatedText, regenerated };
}
