import type { BlankSlot } from './types';

/**
 * Normalize multi-line STDOUT text so minor spacing or CRLF differences do not penalize learners.
 */
export function normalizeOutput(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trim().replace(/[ \t]+/g, ' '))
    .filter((line, idx, arr) => {
      // Drop leading/trailing blank lines while preserving internal structure if any
      if (line.length > 0) return true;
      return idx > 0 && idx < arr.length - 1;
    })
    .join('\n')
    .trim();
}

/**
 * Evaluate an output-tracing submission against accepted expected STDOUT variants.
 */
export function checkTraceAnswer(userInput: string, expectedOutputs: string[]): boolean {
  const normalizedUser = normalizeOutput(userInput);
  if (!normalizedUser) return false;

  return expectedOutputs.some((candidate) => {
    const normalizedCandidate = normalizeOutput(candidate);
    if (normalizedUser === normalizedCandidate) return true;
    // Allow case-insensitive match when candidate is purely alphabetic/boolean words
    if (/^[a-zA-Z\s.,:_-]+$/.test(normalizedCandidate)) {
      return normalizedUser.toLowerCase() === normalizedCandidate.toLowerCase();
    }
    return false;
  });
}

/**
 * Normalize an inline fill-in-the-blank Python token (quotes + outer whitespace).
 */
export function normalizeBlankToken(raw: string): string {
  return raw.trim().replace(/"/g, "'");
}

/**
 * Evaluate every inline blank slot in a fill-in-the-blank code template.
 */
export function evaluateFillBlanks(
  values: string[],
  blanks: BlankSlot[],
): { allPassed: boolean; results: boolean[] } {
  const results = blanks.map((slot, idx) => {
    const userVal = normalizeBlankToken(values[idx] ?? '');
    if (!userVal) return false;
    return slot.accepted.some((ans) => normalizeBlankToken(ans) === userVal);
  });

  return {
    allPassed: results.length > 0 && results.every(Boolean),
    results,
  };
}
