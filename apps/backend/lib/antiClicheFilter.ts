// ─────────────────────────────────────────────────────────────
// lib/antiClicheFilter.ts — Post-generation quality filter
// ─────────────────────────────────────────────────────────────
// Scans LLM response and detects prohibited filler words.
// If found, flags text for regeneration.
// See: COMPORTAMIENTO_DEL_ASISTENTE.md, sections 3 and 8.
// ─────────────────────────────────────────────────────────────

// ─── List of prohibited filler word patterns ──────────────────

const CLICHE_PATTERNS: RegExp[] = [
  /en conclusi[oó]n/gi,
  /en resumen/gi,
  /a modo de cierre/gi,
  /para finalizar/gi,
  /es importante destacar que/gi,
  /cabe resaltar que/gi,
  /vale la pena mencionar/gi,
  /un aspecto (clave|fundamental|crucial) es/gi,
  /juega un papel (crucial|fundamental|vital)/gi,
  /profundizar en el tema/gi,
  /ahondar en este aspecto/gi,
  /esto pone de relieve/gi,
  /esto evidencia/gi,
  /esto resalta la importancia de/gi,
  /en el mundo actual/gi,
  /en la era digital/gi,
  /en un mundo cada vez m[aá]s/gi,
  /no cabe duda de que/gi,
  /sin lugar a dudas/gi,
];

// ─── Analysis result ───────────────────────────────────

export interface FilterResult {
  /** True if text passed filter without filler words */
  passed: boolean;
  /** List of detected filler word matches */
  detected: string[];
  /** Original text analyzed */
  originalText: string;
}

// ─── Analysis function ──────────────────────────────────────

/**
 * Scans `text` against list of prohibited filler word patterns.
 * Does not modify text; only reports matches found.
 *
 * @param text Generated text from LLM to analyze.
 * @returns    FilterResult object with verdict and detected matches.
 */
export function analyzeText(text: string): FilterResult {
  const detected: string[] = [];

  for (const pattern of CLICHE_PATTERNS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null = pattern.exec(text);
    while (match !== null) {
      detected.push(match[0].toLowerCase());
      match = pattern.exec(text);
    }
  }

  return {
    passed: detected.length === 0,
    detected: [...new Set(detected)], // remove duplicates
    originalText: text,
  };
}

// ─── Correction Prompt ─────────────────────────────────────

/**
 * Generates a correction prompt requesting LLM regeneration
 * omitting detected filler words.
 *
 * @param originalText Text that failed filter.
 * @param detected     List of detected filler words.
 * @returns            Regeneration prompt ready to inject.
 */
export function buildRegenerationPrompt(
  originalText: string,
  detected: string[],
): string {
  const formattedDetected = detected.map((d) => `"${d}"`).join(', ');

  return `El siguiente texto contiene muletillas o frases de relleno de IA que deben eliminarse. Reescríbelo manteniendo exactamente el mismo contenido académico, pero sin usar estas expresiones detectadas: ${formattedDetected}.

Texto a reescribir:
${originalText}

Instrucciones de reescritura:
- No elimines ni cambies el contenido informativo.
- Reemplaza las muletillas por transiciones naturales o simplemente elimínalas si el párrafo fluye sin ellas.
- Mantén el tono y perfil académico del texto original.`;
}
