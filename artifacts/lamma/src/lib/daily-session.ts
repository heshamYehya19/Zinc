import {
  MAX_WORD_TRIES,
  getStreak,
  loadHistory,
  saveResult,
  type DayResult,
} from '@/lib/daily';
import { digits } from '@/lib/lamma';

/* ---------- Today's unfinished game ---------- */

export interface Progress {
  wordTries: number;
  wordSolved: boolean;
  /** Moved on from the word to the expression. */
  onExpression: boolean;
  /** Saved as soon as it is answered, so a reload gives no second go. */
  expressionCorrect?: boolean;
  onQuestion?: boolean;
}

const KEY = 'lamma-daily-progress';
const FRESH: Progress = {
  wordTries: 0,
  wordSolved: false,
  onExpression: false,
};

// Kept in memory too, so leaving the page is not a reset when storage is blocked.
const progressMemory: Record<string, Progress> = {};
const resultMemory: Record<string, DayResult> = {};

export const isWordDone = (p: Progress) =>
  p.wordSolved || p.wordTries >= MAX_WORD_TRIES;

export function loadProgress(date: string): Progress {
  if (progressMemory[date]) return progressMemory[date];
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')?.[date];
    if (!saved || !Number.isInteger(saved.wordTries)) return FRESH;
    const progress: Progress = {
      wordTries: Math.min(Math.max(saved.wordTries, 0), MAX_WORD_TRIES),
      wordSolved: saved.wordSolved === true,
      onExpression: false,
    };
    progress.onExpression = saved.onExpression === true && isWordDone(progress);
    if (typeof saved.expressionCorrect === 'boolean') {
      progress.expressionCorrect = saved.expressionCorrect;
      progress.onQuestion = saved.onQuestion === true;
    }
    return progress;
  } catch {
    return FRESH;
  }
}

export function saveProgress(date: string, progress: Progress) {
  progressMemory[date] = progress;
  try {
    // Only today matters, so older days are dropped here.
    localStorage.setItem(KEY, JSON.stringify({ [date]: progress }));
  } catch {
    // Storage blocked: the in-memory copy lasts for this visit.
  }
}

/* ---------- Finished days ---------- */

const allResults = () => ({ ...resultMemory, ...loadHistory() });

export const getResult = (date: string): DayResult | undefined =>
  allResults()[date];

export const currentStreak = (date: string) => getStreak(allResults(), date);

/** Saves the day and returns the result that counts (the first one). */
export function finishDay(date: string, result: DayResult): DayResult {
  saveResult(date, result);
  resultMemory[date] ??= result;
  return getResult(date) ?? result;
}

/* ---------- Letter tiles ---------- */

/**
 * One tile per letter, in the puzzle's scrambled order. A shadda or other mark
 * stays on its letter instead of becoming a tile of its own.
 */
export function buildTiles(word: string, scrambled: string[]): string[] {
  const left: string[] = word.match(/\P{M}\p{M}*/gu) ?? [];
  const tiles: string[] = [];
  for (const char of scrambled) {
    const at = left.findIndex((letter) => letter.startsWith(char));
    if (at >= 0) tiles.push(...left.splice(at, 1));
  }
  // Dropping a loose mark can leave the letters already in order.
  if (tiles.join('') === word) tiles.push(...tiles.splice(0, 1));
  return tiles;
}

/* ---------- Wording ---------- */

export function daysText(days: number): string {
  if (days === 1) return 'يوم واحد';
  if (days === 2) return 'يومين';
  return `${digits(days)} ${days <= 10 ? 'أيام' : 'يوم'}`;
}

export function triesLeftText(tries: number): string {
  if (tries === 1) return 'ضايل محاولة وحدة';
  if (tries === 2) return 'ضايل محاولتين';
  return `ضايل ${digits(tries)} محاولات`;
}

export function wordResultText({ wordSolved, wordTries }: DayResult): string {
  if (!wordSolved) return 'ما زبطت';
  return `زبطت من ${['أول', 'ثاني', 'ثالث'][wordTries - 1] ?? digits(wordTries)} محاولة`;
}

export const expressionResultText = (result: DayResult) =>
  result.expressionCorrect ? 'صح' : 'غلط';

/* ---------- Sharing ---------- */

/** Never includes the word, the expression or its meaning. */
export function shareText(
  number: number,
  result: DayResult,
  streak: number,
): string {
  const url = `${window.location.origin}${import.meta.env.BASE_URL}daily`;
  return [
    `اللمّة، تحدي اليوم رقم ${digits(number)}`,
    `ترتيب الكلمة: ${wordResultText(result)}`,
    `معنى الحكي: ${expressionResultText(result)}`,
    ...(result.questionCorrect === undefined
      ? []
      : [`السؤال العام: ${result.questionCorrect ? 'صح' : 'غلط'}`]),
    ...(streak > 1 ? [`${daysText(streak)} ورا بعض`] : []),
    'فرجيني شطارتك:',
    url,
  ].join('\n');
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareResult(text: string): Promise<ShareOutcome> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      // Closed the share sheet, or tapped twice while it was opening.
      if (name === 'AbortError' || name === 'InvalidStateError') {
        return 'cancelled';
      }
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
