import {
  easyQuestions,
  hardQuestions,
  hardSayings,
  hardSecretWords,
  hardSituations,
  sayings,
  secretWords,
  situations,
} from '@/data/content';

export type GameId = 'mathal' | 'maththil' | 'ihki' | 'quiz';
export type Level = 'easy' | 'hard';

export const LEVELS: { id: Level; name: string }[] = [
  { id: 'easy', name: 'سهل' },
  { id: 'hard', name: 'صعب' },
];

/** Games where the team answers aloud, then reveals. */
export const isRevealGame = (game: GameId) =>
  game === 'mathal' || game === 'quiz';

export const POOLS = {
  mathal: { easy: sayings, hard: hardSayings },
  maththil: { easy: situations, hard: hardSituations },
  ihki: { easy: secretWords, hard: hardSecretWords },
  quiz: { easy: easyQuestions, hard: hardQuestions },
};
export type TeamIndex = 0 | 1;
export type MarkResult = 'got' | 'wrong' | 'slip' | 'skip';

export interface GameInfo {
  id: GameId;
  name: string;
  tagline: string;
  image: string;
  imageBg: string;
  steps: string[];
  passHint: string;
}

export const SAYINGS_PER_TURN = 5;
export const TURN_SECONDS = 60;
// Three turns each uses 30 cards, within the size of every list.
export const TURN_OPTIONS = [1, 2, 3];

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}.jpg`;

export const HERO_IMAGE = image('hero-gathering');
export const DAILY_IMAGE = image('daily-coffee');
export const WIN_IMAGE = image('win-dabke');

export const GAMES: GameInfo[] = [
  {
    id: 'mathal',
    name: 'كمّل المثل',
    tagline: 'ستّي حافظتهم كلهم. وإنتو؟',
    image: image('game-mathal'),
    imageBg: 'bg-muted',
    steps: [
      'واحد من الفريق بقرأ أول المثل بصوت عالي.',
      'الفريق بكمّله قبل ما تكشفوا الجواب.',
      'خمس أمثال بكل دور، وكل مثل صح بنقطة.',
    ],
    passHint: 'اللي ماسك التلفون بقرأ، والكل بجاوب.',
  },
  {
    id: 'maththil',
    name: 'مثّلها',
    tagline: 'ولا كلمة! إيديك ووجهك وبس.',
    image: image('game-maththil'),
    imageBg: 'bg-accent',
    steps: [
      'واحد بمسك التلفون وبشوف الموقف لحاله.',
      'بمثّله لفريقه بدون ولا كلمة، ولا حتى همسة.',
      'معكم ٦٠ ثانية. عرفوها؟ نقطة. صعبة؟ طنّشوها وخذوا غيرها.',
    ],
    passHint: 'اللي بده يمثّل بس هو اللي بشوف الشاشة.',
  },
  {
    id: 'ihki',
    name: 'احكيها بدون ما تحكيها',
    tagline: 'الكلمة على راس لسانك، وممنوع تطلع.',
    image: image('game-ihki'),
    imageBg: 'bg-card',
    steps: [
      'واحد بمسك التلفون وبوصف الكلمة السرية لفريقه.',
      'ممنوع يحكي الكلمة نفسها ولا أي كلمة من الممنوعات اللي تحتها.',
      'معكم ٦٠ ثانية. عرفوها؟ نقطة إلكم. زلّ لسانه؟ بتنقص نقطة.',
    ],
    passHint: 'اللي بده يوصف بس هو اللي بشوف الشاشة. والفريق الثاني يفتّح ذانه.',
  },
  {
    id: 'quiz',
    name: 'سؤال وجواب',
    tagline: 'من البترا للمريخ. مين الفهمان فيكم؟',
    image: image('hero-gathering'),
    imageBg: 'bg-primary',
    steps: [
      'واحد من الفريق بقرأ السؤال بصوت عالي.',
      'الفريق بتشاور وبجاوب قبل ما تكشفوا الجواب.',
      'خمس أسئلة بكل دور، وكل جواب صح بنقطة.',
    ],
    passHint: 'اللي ماسك التلفون بقرأ، والكل بجاوب.',
  },
];

export const findGame = (id: string | undefined) =>
  GAMES.find((game) => game.id === id);

/* ---------- Arabic text helpers ---------- */

export const digits = (value: number) =>
  `${value < 0 ? '\u2212' : ''}${Math.abs(value)}`.replace(
    /\d/g,
    (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)],
  );

export function pointsText(points: number): string {
  if (points < 0) return `ناقص ${pointsText(-points)}`;
  if (points === 0) return 'ولا نقطة';
  if (points === 1) return 'نقطة وحدة';
  if (points === 2) return 'نقطتين';
  return `${digits(points)} ${points <= 10 ? 'نقاط' : 'نقطة'}`;
}

export function turnsText(turns: number): string {
  if (turns === 1) return 'دور واحد';
  if (turns === 2) return 'دورين';
  return `${digits(turns)} أدوار`;
}

/* ---------- Setup, remembered between visits ---------- */

export interface Setup {
  teamA: string;
  teamB: string;
  turns: number;
  level: Level;
}

export const NAME_PAIRS: [string, string][] = [
  ['دار عمي', 'دار خالي'],
  ['الكبار', 'الزغار'],
  ['الشباب', 'الصبايا'],
  ['جماعة المنسف', 'جماعة المقلوبة'],
  ['أهل الشاي', 'أهل القهوة'],
];

export const DEFAULT_SETUP: Setup = {
  teamA: NAME_PAIRS[0][0],
  teamB: NAME_PAIRS[0][1],
  turns: 2,
  level: 'easy',
};

const STORAGE_KEY = 'lamma-setup';

export function loadSetup(): Setup {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? 'null',
    ) as Partial<Setup> | null;
    if (!saved) return DEFAULT_SETUP;
    return {
      teamA:
        typeof saved.teamA === 'string' && saved.teamA
          ? saved.teamA
          : DEFAULT_SETUP.teamA,
      teamB:
        typeof saved.teamB === 'string' && saved.teamB
          ? saved.teamB
          : DEFAULT_SETUP.teamB,
      turns: TURN_OPTIONS.includes(Number(saved.turns))
        ? Number(saved.turns)
        : DEFAULT_SETUP.turns,
      level: saved.level === 'hard' ? 'hard' : 'easy',
    };
  } catch {
    return DEFAULT_SETUP;
  }
}

// Kept in memory too, so names survive when storage is blocked.
let current: Setup | null = null;

export const getSetup = () => (current ??= loadSetup());

export function saveSetup(setup: Setup) {
  current = setup;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(setup));
  } catch {
    // Private browsing: the in-memory copy is enough.
  }
}

/* ---------- Decks ---------- */

const seen = new Map<string, Set<number>>();

function seenFor(game: GameId, level: Level): Set<number> {
  const key = `${game}-${level}`;
  if (!seen.has(key)) seen.set(key, new Set());
  return seen.get(key)!;
}

function shuffle(items: number[]): number[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Full shuffled deck: cards not seen in earlier matches come first. */
export function buildDeck(game: GameId, level: Level): number[] {
  const used = seenFor(game, level);
  const all = Array.from({ length: POOLS[game][level].length }, (_, i) => i);
  return [
    ...shuffle(all.filter((i) => !used.has(i))),
    ...shuffle(all.filter((i) => used.has(i))),
  ];
}

export const markSeen = (game: GameId, level: Level, card: number) =>
  seenFor(game, level).add(card);

export function cardTitle(game: GameId, level: Level, card: number): string {
  if (game === 'mathal') {
    const { start, end } = POOLS.mathal[level][card];
    return `${start} ${end}`;
  }
  if (game === 'maththil') return POOLS.maththil[level][card];
  if (game === 'ihki') return POOLS.ihki[level][card].word;
  const { question, answer } = POOLS.quiz[level][card];
  return `${question} ${answer}`;
}

/* ---------- Sound ---------- */

let audio: AudioContext | null = null;

const TUNES: Record<string, [number, number][]> = {
  good: [
    [660, 0],
    [880, 0.09],
  ],
  bad: [
    [220, 0],
    [165, 0.12],
  ],
  skip: [[400, 0]],
  end: [
    [520, 0],
    [520, 0.18],
    [390, 0.36],
  ],
};

/** iOS only allows audio that was first opened inside a tap. */
export function unlockAudio() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    // No audio support: stay silent.
  }
}

/** Short synthesised cues. */
export function play(tune: 'good' | 'bad' | 'skip' | 'end') {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const start = audio.currentTime;
    for (const [frequency, delay] of TUNES[tune]) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.25, start + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, start + delay + 0.22);
      osc.connect(gain).connect(audio.destination);
      osc.start(start + delay);
      osc.stop(start + delay + 0.24);
    }
    if (tune === 'end') navigator.vibrate?.([200, 100, 200]);
  } catch {
    // The game is fully playable without sound.
  }
}
