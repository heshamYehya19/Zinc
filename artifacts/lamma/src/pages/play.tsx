import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Ban, Check, SkipForward, X } from 'lucide-react';
import { Link, useParams } from 'wouter';
import { btn } from '@/components/lamma/btn';
import { LeaveDialog } from '@/components/lamma/leave-dialog';
import { ScoreBar } from '@/components/lamma/score-bar';
import { TeaTimer } from '@/components/lamma/tea-timer';
import { WovenBand, WovenCover } from '@/components/lamma/woven';
import { useCountdown } from '@/hooks/use-countdown';
import {
  POINTS,
  activeTeam,
  currentCard,
  useMatch,
  type MatchState,
} from '@/hooks/use-match';
import { useWakeLock } from '@/hooks/use-wake-lock';
import {
  HERO_IMAGE,
  LEVELS,
  POOLS,
  isRevealGame,
  type Level,
  SAYINGS_PER_TURN,
  TURN_SECONDS,
  WIN_IMAGE,
  buildDeck,
  cardTitle,
  digits,
  findGame,
  getSetup,
  markSeen,
  play,
  pointsText,
  turnsText,
  unlockAudio,
  type GameInfo,
  type MarkResult,
} from '@/lib/lamma';
import { cn } from '@/lib/utils';
import NotFound from '@/pages/not-found';

export default function PlayPage() {
  const params = useParams<{ game: string }>();
  const game = findGame(params.game);
  if (!game) return <NotFound />;
  return <Match key={game.id} game={game} />;
}

function Match({ game }: { game: GameInfo }) {
  const [setup] = useState(getSetup);
  const names: [string, string] = [setup.teamA, setup.teamB];
  const [state, dispatch] = useMatch(game.id, setup.turns);
  const [paused, setPaused] = useState(false);
  const { phase } = state;
  const team = activeTeam(state);
  const card = currentCard(state);

  useWakeLock(phase === 'pass' || phase === 'play');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  useEffect(() => {
    if (phase === 'play') markSeen(game.id, setup.level, card);
  }, [phase, card, game.id, setup.level]);

  // Locking the phone or switching apps mid-turn stops the clock.
  useEffect(() => {
    if (phase !== 'play') return;
    const onHide = () => {
      if (document.visibilityState === 'hidden') setPaused(true);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [phase]);

  const start = (rematch = false) =>
    dispatch({ type: 'start', deck: buildDeck(game.id, setup.level), rematch });

  const mark = (result: MarkResult) => {
    play(result === 'got' ? 'good' : result === 'skip' ? 'skip' : 'bad');
    dispatch({ type: 'mark', result, pos: state.pos });
  };

  if (phase === 'howto') {
    return (
      <HowTo
        game={game}
        names={names}
        turns={setup.turns}
        level={setup.level}
        onStart={() => start()}
      />
    );
  }

  if (phase === 'end') {
    return <EndScreen state={state} names={names} onAgain={() => start(true)} />;
  }

  return (
    <>
      <TeamScreen
        team={team}
        cover={phase === 'pass'}
        header={
          <ScoreBar
            names={names}
            scores={state.scores}
            active={team}
            onLeave={() => setPaused(true)}
          />
        }
      >
        {phase === 'pass' && (
          <PassScreen
            key={state.turn}
            game={game}
            name={names[team]}
            round={Math.floor(state.turn / 2) + 1}
            rounds={setup.turns}
            onReady={() => {
              unlockAudio();
              dispatch({ type: 'ready' });
            }}
          />
        )}
        {phase === 'play' && isRevealGame(game.id) && (
          <SayingTurn
            key={state.turn}
            state={state}
            level={setup.level}
            onReveal={() => dispatch({ type: 'reveal' })}
            onMark={mark}
          />
        )}
        {phase === 'play' && !isRevealGame(game.id) && (
          <TimedTurn
            key={state.turn}
            state={state}
            level={setup.level}
            paused={paused}
            onMark={mark}
            onTimeUp={() => {
              play('end');
              dispatch({ type: 'timeUp', turn: state.turn });
            }}
          />
        )}
        {phase === 'turnEnd' && (
          <TurnEnd
            state={state}
            level={setup.level}
            names={names}
            onNext={() => dispatch({ type: 'next' })}
          />
        )}
      </TeamScreen>

      {phase === 'play' && (
        <div
          key={state.turn}
          className="cover-lift pointer-events-none fixed inset-0 z-40"
          aria-hidden="true"
        >
          <WovenCover team={team} />
        </div>
      )}

      <LeaveDialog
        open={paused}
        onResume={() => setPaused(false)}
        onEnd={() => {
          setPaused(false);
          dispatch({ type: 'endEarly' });
        }}
      />
    </>
  );
}

/* ---------- Shell ---------- */

function TeamScreen({
  team,
  cover,
  header,
  children,
}: {
  team: 0 | 1;
  cover: boolean;
  header: ReactNode;
  children: ReactNode;
}) {
  return (
    <main
      className={cn(
        'on-team relative min-h-[100dvh] text-card',
        team === 0 ? 'bg-primary' : 'bg-secondary',
      )}
    >
      {cover && <WovenCover team={team} />}
      <div className="screen-pad relative mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col gap-5">
        {header}
        {children}
      </div>
    </main>
  );
}

/* ---------- Before the match ---------- */

function HowTo({
  game,
  names,
  turns,
  level,
  onStart,
}: {
  level: Level;
  game: GameInfo;
  names: [string, string];
  turns: number;
  onStart: () => void;
}) {
  return (
    <main className="min-h-[100dvh] md:grid md:grid-cols-2">
      <div className="relative md:order-2">
        <img
          src={game.image}
          alt=""
          className={cn(
            'h-[34dvh] w-full object-cover object-[50%_30%] md:h-[100dvh]',
            game.imageBg,
          )}
        />
        <WovenBand className="absolute inset-x-0 bottom-0 translate-y-1/2 md:translate-y-0" />
        <Link
          href="/lamma"
          aria-label="ارجعوا لاختيار اللعبة"
          data-testid="link-back-setup"
          className="absolute start-5 top-[max(1rem,env(safe-area-inset-top))] grid size-12 place-items-center rounded-2xl bg-foreground text-card"
        >
          <ArrowRight className="size-6" aria-hidden="true" />
        </Link>
      </div>
      <div className="screen-pad mx-auto flex min-h-[66dvh] w-full max-w-xl flex-col !pt-8 md:justify-center">
        <h1 className="font-display text-5xl text-primary">{game.name}</h1>
        <ol className="mt-5 space-y-4">
          {game.steps.map((step, index) => (
            <li key={step} className="flex items-start gap-4 text-lg">
              <span
                className="font-display w-7 shrink-0 text-center text-4xl !leading-none text-primary"
                aria-hidden="true"
              >
                {digits(index + 1)}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 font-semibold" data-testid="text-match-summary">
          {names[0]} ضد {names[1]}، {turnsText(turns)} لكل فريق، مستوى{' '}
          {LEVELS.find((item) => item.id === level)?.name}.
        </p>
        <div className="mt-auto pt-6 md:mt-0">
          <button
            type="button"
            onClick={onStart}
            data-testid="button-start-match"
            className={btn('red', 'w-full text-xl')}
          >
            فهمنا، يلا نبلّش
          </button>
        </div>
      </div>
    </main>
  );
}

/* ---------- Pass the phone ---------- */

function PassScreen({
  game,
  name,
  round,
  rounds,
  onReady,
}: {
  game: GameInfo;
  name: string;
  round: number;
  rounds: number;
  onReady: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="pop-in rounded-3xl bg-card px-6 py-9 text-center text-foreground">
        <p className="font-semibold text-muted-foreground">
          الدور {digits(round)} من {digits(rounds)}
        </p>
        <h1 className="mt-3">
          <span className="block text-xl font-semibold">مرّروا التلفون لـ</span>
          <span
            className="font-display mt-2 block break-words text-6xl"
            data-testid="text-next-team"
          >
            {name}
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-xs text-lg">{game.passHint}</p>
        <button
          type="button"
          onClick={onReady}
          data-testid="button-ready"
          className={btn('red', 'mt-7 w-full text-xl')}
        >
          {isRevealGame(game.id) ? 'التلفون معنا، يلا' : 'التلفون معي، اكشف'}
        </button>
      </div>
    </div>
  );
}

/* ---------- Playing ---------- */

/** Ignores a second tap landing on the card that just slid in. */
function useSingleTap(onMark: (result: MarkResult) => void) {
  const last = useRef(0);
  return (result: MarkResult) => {
    const now = performance.now();
    if (now - last.current < 400) return;
    last.current = now;
    onMark(result);
  };
}

function SayingTurn({
  state,
  level,
  onReveal,
  onMark,
}: {
  state: MatchState;
  level: Level;
  onReveal: () => void;
  onMark: (result: MarkResult) => void;
}) {
  const tap = useSingleTap(onMark);
  const card = currentCard(state);
  const isQuiz = state.game === 'quiz';
  const saying = isQuiz
    ? {
        start: POOLS.quiz[level][card].question,
        end: POOLS.quiz[level][card].answer,
      }
    : POOLS.mathal[level][card];
  const size = isQuiz
    ? 'text-[clamp(2rem,8vw,3rem)]'
    : 'text-[clamp(2.5rem,11vw,3.75rem)]';
  const number = state.log.length + 1;

  return (
    <>
      <div className="flex items-center justify-between gap-4 font-semibold">
        <span data-testid="text-progress">
          {isQuiz ? 'السؤال' : 'المثل'} {digits(number)} من {digits(SAYINGS_PER_TURN)}
        </span>
        <span className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: SAYINGS_PER_TURN }, (_, i) => (
            <span
              key={i}
              className={cn(
                'size-3.5 rotate-45 border-2 border-card',
                state.log[i]?.result === 'got' &&
                  'border-background bg-background',
                state.log[i]?.result === 'wrong' &&
                  'border-foreground bg-foreground',
              )}
            />
          ))}
        </span>
      </div>

      <div
        key={state.pos}
        className="pop-in flex flex-1 flex-col justify-center rounded-3xl bg-card px-6 py-8 text-center text-foreground"
        aria-live="polite"
      >
        <p
          className={cn('font-display !leading-tight', size)}
          data-testid="text-saying-start"
        >
          {saying.start}
          {!state.revealed && !isQuiz && '...'}
        </p>
        {state.revealed && (
          <p
            className={cn(
              'font-display pop-in mt-4 !leading-tight text-primary',
              size,
            )}
            data-testid="text-saying-end"
          >
            {saying.end}
          </p>
        )}
      </div>

      {state.revealed ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => tap('got')}
            data-testid="button-mark-correct"
            className={btn('sun', 'min-h-20 text-xl')}
          >
            <Check className="size-7" strokeWidth={3} aria-hidden="true" />
            صح عليكم
          </button>
          <button
            type="button"
            onClick={() => tap('wrong')}
            data-testid="button-mark-wrong"
            className={btn('ink', 'min-h-20 text-xl')}
          >
            <X className="size-7" strokeWidth={3} aria-hidden="true" />
            غلط
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onReveal}
          data-testid="button-reveal"
          className={btn('sun', 'min-h-20 text-xl')}
        >
          {isQuiz ? 'جاوبتوا؟ اكشفوا الجواب' : 'جاوبتوا؟ اكشفوا الباقي'}
        </button>
      )}
    </>
  );
}

function TimedTurn({
  state,
  level,
  paused,
  onMark,
  onTimeUp,
}: {
  state: MatchState;
  level: Level;
  paused: boolean;
  onMark: (result: MarkResult) => void;
  onTimeUp: () => void;
}) {
  const tap = useSingleTap(onMark);
  const { secondsLeft, fraction } = useCountdown(
    TURN_SECONDS,
    !paused,
    onTimeUp,
  );
  const card = currentCard(state);
  const isWords = state.game === 'ihki';

  return (
    <>
      <TeaTimer secondsLeft={secondsLeft} fraction={fraction} />

      <div
        key={state.pos}
        className="pop-in flex flex-1 flex-col justify-center rounded-3xl bg-card px-6 py-6 text-center text-foreground"
      >
        {isWords ? (
          <>
            <p
              className="font-display break-words text-[clamp(3rem,14vw,4.5rem)]"
              data-testid="text-secret-word"
            >
              {POOLS.ihki[level][card].word}
            </p>
            <p className="mt-5 flex items-center justify-center gap-2 font-bold text-primary">
              <Ban className="size-5" strokeWidth={3} aria-hidden="true" />
              ممنوع تحكي
            </p>
            <ul className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-1 text-2xl font-semibold">
              {POOLS.ihki[level][card].banned.map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="font-semibold text-muted-foreground">
              مثّل بدون ولا كلمة
            </p>
            <p
              className="font-display mt-3 text-[clamp(2.25rem,10vw,3.5rem)] !leading-tight"
              data-testid="text-situation"
            >
              {POOLS.maththil[level][card]}
            </p>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => tap('got')}
          data-testid="button-mark-got"
          className={btn('sun', 'col-span-2 min-h-20 text-2xl')}
        >
          <Check className="size-8" strokeWidth={3} aria-hidden="true" />
          عرفوها!
        </button>
        {isWords && (
          <button
            type="button"
            onClick={() => tap('slip')}
            data-testid="button-mark-slip"
            className={btn('ink')}
          >
            <Ban className="size-6" aria-hidden="true" />
            زلّ لسانه
          </button>
        )}
        <button
          type="button"
          onClick={() => tap('skip')}
          data-testid="button-skip"
          className={btn('line', isWords ? undefined : 'col-span-2')}
        >
          <SkipForward className="size-6 -scale-x-100" aria-hidden="true" />
          طنّشها
        </button>
      </div>
    </>
  );
}

/* ---------- After a turn ---------- */

const RESULT_LABEL: Record<MarkResult, string> = {
  got: 'صح',
  wrong: 'غلط',
  slip: 'زلّة لسان',
  skip: 'طنّشتوها',
};

function TurnEnd({
  state,
  level,
  names,
  onNext,
}: {
  state: MatchState;
  level: Level;
  names: [string, string];
  onNext: () => void;
}) {
  const team = activeTeam(state);
  const points = state.log.reduce((sum, item) => sum + POINTS[item.result], 0);
  const last = state.turn + 1 >= state.totalTurns;

  // The clock can run out mid-tap; don't let that tap skip this screen.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <>
      <div className="pt-4 text-center">
        <p className="text-xl font-semibold">
          {isRevealGame(state.game) ? 'خلص دوركم!' : 'خلص الوقت، وخلص الشاي!'}
        </p>
        <h1
          className="font-display mt-2 text-6xl text-background"
          data-testid="text-turn-points"
        >
          {pointsText(points)}
        </h1>
        <p className="mt-1 text-lg">لـ {names[team]} بهالدور</p>
      </div>

      <div className="flex-1">
        {state.log.length === 0 ? (
          <p className="rounded-3xl bg-card px-6 py-8 text-center text-lg text-foreground">
            ولا ورقة مشت معكم. بسيطة، الجاي أحسن.
          </p>
        ) : (
          <ul className="divide-y divide-foreground/15 rounded-3xl bg-card px-5 py-2 text-foreground">
            {state.log.map((item, index) => (
              <li
                key={index}
                className="flex items-center justify-between gap-4 py-3"
                data-testid={`row-result-${index}`}
              >
                <span className="font-semibold">
                  {cardTitle(state.game, level, item.card)}
                </span>
                <span
                  className={cn(
                    'shrink-0 text-sm font-bold',
                    item.result === 'got'
                      ? 'text-secondary'
                      : item.result === 'skip'
                        ? 'text-muted-foreground'
                        : 'text-primary',
                  )}
                >
                  {RESULT_LABEL[item.result]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={() => ready && onNext()}
        data-testid="button-next-turn"
        className={btn('sun', 'min-h-16 text-xl')}
      >
        {last ? 'شوفوا النتيجة' : `الدور على ${names[team === 0 ? 1 : 0]}`}
      </button>
    </>
  );
}

/* ---------- Result ---------- */

function EndScreen({
  state,
  names,
  onAgain,
}: {
  state: MatchState;
  names: [string, string];
  onAgain: () => void;
}) {
  const [a, b] = state.scores;
  const tie = a === b;
  const winner = a > b ? 0 : 1;

  return (
    <main className="min-h-[100dvh] md:grid md:grid-cols-2">
      <div className="relative md:order-2">
        <img
          src={tie ? HERO_IMAGE : WIN_IMAGE}
          alt={tie ? 'العيلة قاعدة مع بعض' : 'العيلة بتدبك فرحانة بالفوز'}
          className="h-[36dvh] w-full bg-muted object-cover md:h-[100dvh]"
        />
        <WovenBand className="absolute inset-x-0 bottom-0 translate-y-1/2 md:translate-y-0" />
      </div>
      <div className="screen-pad mx-auto flex min-h-[64dvh] w-full max-w-xl flex-col !pt-8 md:justify-center">
        <p className="text-xl font-semibold">
          {tie ? 'لا غالب ولا مغلوب' : 'مبروك يا'}
        </p>
        <h1
          className={cn(
            'font-display break-words text-6xl sm:text-7xl',
            !tie && (winner === 0 ? 'text-primary' : 'text-secondary'),
          )}
          data-testid="text-winner"
        >
          {tie ? 'تعادل!' : names[winner]}
        </h1>
        <p className="mt-2 text-xl">
          {tie
            ? 'الشاي على الكل، وبدها جولة ثانية تحسمها.'
            : `والشاي على ${names[winner === 0 ? 1 : 0]}، وما بدنا أعذار.`}
        </p>

        <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-3xl text-card">
          {([0, 1] as const).map((team) => (
            <div
              key={team}
              className={cn(
                'min-w-0 px-5 py-4',
                team === 0 ? 'bg-primary' : 'bg-secondary',
              )}
              data-testid={`status-final-${team}`}
            >
              <dt className="truncate font-semibold">{names[team]}</dt>
              <dd dir="ltr" className="font-display text-right text-6xl">
                {digits(state.scores[team])}
              </dd>
            </div>
          ))}
        </dl>
        {state.endedEarly && (
          <p className="mt-3 text-muted-foreground">
            وقّفتوها قبل آخر دور، فهاي النتيجة لحد هون.
          </p>
        )}

        <div className="mt-auto space-y-3 pt-6 md:mt-0">
          <button
            type="button"
            onClick={onAgain}
            data-testid="button-play-again"
            className={btn('red', 'w-full text-xl')}
          >
            كمان مرة!
          </button>
          <Link
            href="/lamma"
            data-testid="link-switch-game"
            className={btn('ink', 'w-full')}
          >
            غيّروا اللعبة
          </Link>
        </div>
      </div>
    </main>
  );
}
