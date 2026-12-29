import { dailyExpressions, dailyQuestions, dailyWords } from '@/data/daily';

const START = Date.UTC(2026, 11, 29); // first puzzle

/** Calendar date in Jordan as YYYY-MM-DD, so everyone gets the same puzzle. */
export function ammanDate(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman' }).format(now);
}

const dayIndex = (date: string) =>
  Math.round((Date.parse(date + 'T00:00:00Z') - START) / 86_400_000);

/** Deterministic shuffle. */
function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed * 2654435761 + 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = Math.abs(s) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const wrap = (i: number, n: number) => ((i % n) + n) % n;

export function getPuzzle(date: string) {
  const day = dayIndex(date);
  const { word, hint } = dailyWords[wrap(day, dailyWords.length)];
  const letters = Array.from(word);
  let scrambled = letters;
  for (let k = 1; scrambled.join('') === word && k < 20; k++) {
    scrambled = shuffle(letters, day + k);
  }
  const e = dailyExpressions[wrap(day, dailyExpressions.length)];
  const q = dailyQuestions[wrap(day, dailyQuestions.length)];
  return {
    question: q.question,
    questionAnswer: q.correct,
    questionOptions: shuffle([q.correct, ...q.wrong], day + 13),
    number: day + 1,
    word,
    hint,
    scrambled,
    expression: e.expression,
    answer: e.correct,
    options: shuffle([e.correct, ...e.wrong], day + 7),
  };
}

export interface DayResult {
  wordSolved: boolean;
  wordTries: number;
  expressionCorrect: boolean;
  /** Missing on days finished before the question was added. */
  questionCorrect?: boolean;
}

export const MAX_WORD_TRIES = 3;

const KEY = 'lamma-daily';

/** Finished days, keyed by date. Saved on this device only. */
export function loadHistory(): Record<string, DayResult> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

export function saveResult(date: string, result: DayResult) {
  const history = loadHistory();
  if (history[date]) return; // first attempt counts
  history[date] = result;
  try {
    localStorage.setItem(KEY, JSON.stringify(history));
  } catch {
    // storage blocked: the streak just is not kept
  }
}

/** Consecutive days played, ending today or yesterday. */
export function getStreak(history: Record<string, DayResult>, today: string): number {
  const cursor = new Date(today + 'T12:00:00Z');
  const key = () => cursor.toISOString().slice(0, 10);
  if (!history[key()]) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (history[key()]) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
