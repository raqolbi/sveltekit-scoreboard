// Best scores, saved in the browser's localStorage so they survive a page reload.
// localStorage only stores text, so the scores are turned into JSON and back.

import type { Level } from './deck';

export type Score = { moves: number; seconds: number };
export type BestScores = Partial<Record<Level, Score>>;

const KEY = 'svelte5-memory-game:best';

// Stored data can be edited by anyone in the browser's dev tools, so check its shape.
function isScore(value: unknown): value is Score {
  if (typeof value !== 'object' || value === null) return false;
  const { moves, seconds } = value as Record<string, unknown>;
  return Number.isInteger(moves) && Number.isInteger(seconds);
}

/** Fewer moves wins; on a tie, the faster time wins. */
export function isBetter(score: Score, best: Score | undefined): boolean {
  if (!best) return true;
  if (score.moves !== best.moves) return score.moves < best.moves;
  return score.seconds < best.seconds;
}

export function loadBest(): BestScores {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const result: BestScores = {};
    if (isScore(parsed.easy)) result.easy = parsed.easy;
    if (isScore(parsed.hard)) result.hard = parsed.hard;
    return result;
  } catch {
    // No localStorage (private mode, server render) or broken JSON: start fresh.
    return {};
  }
}

/**
 * Saves `score` if it beats the one in `current`, the table the caller already has
 * (by default, what is stored). Returns the updated table and whether it is a new record.
 */
export function saveBest(
  level: Level,
  score: Score,
  current: BestScores = loadBest(),
): { best: BestScores; isNew: boolean } {
  const best = { ...current };
  if (!isBetter(score, best[level])) return { best, isNew: false };
  best[level] = score;
  try {
    localStorage.setItem(KEY, JSON.stringify(best));
  } catch {
    // Storage full or blocked: the record is not saved, but the returned table still has it,
    // so the caller can keep it for this visit.
  }
  return { best, isNew: true };
}
