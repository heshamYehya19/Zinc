import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Eraser, Share2, Undo2, X } from 'lucide-react';
import { Link } from 'wouter';
import { btn } from '@/components/lamma/btn';
import { WovenBand } from '@/components/lamma/woven';
import {
  MAX_WORD_TRIES,
  ammanDate,
  getPuzzle,
  type DayResult,
} from '@/lib/daily';
import {
  buildTiles,
  currentStreak,
  daysText,
  expressionResultText,
  finishDay,
  getResult,
  isWordDone,
  loadProgress,
  saveProgress,
  shareResult,
  shareText,
  triesLeftText,
  wordResultText,
  type Progress,
  type ShareOutcome,
} from '@/lib/daily-session';
import { DAILY_IMAGE, digits, play } from '@/lib/lamma';
import { cn } from '@/lib/utils';

type Puzzle = ReturnType<typeof getPuzzle>;

export default function DailyPage() {
  // Fixed for the whole visit, so midnight can't swap the puzzle mid-game.
  const [date] = useState(() => ammanDate());
  const puzzle = useMemo(() => getPuzzle(date), [date]);
  const [progress, setProgress] = useState(() => loadProgress(date));
  const [result, setResult] = useState(() => getResult(date));
  const [showResult, setShowResult] = useState(() => result !== undefined);
  const [picked, setPicked] = useState<string | null>(null);

  const [pickedAnswer, setPickedAnswer] = useState<string | null>(null);

  const screen = showResult
    ? 'result'
    : progress.onQuestion
      ? 'question'
      : progress.onExpression
      ? 'expression'
      : 'word';

  const mainRef = useRef<HTMLElement>(null);
  const firstScreen = useRef(screen);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (screen !== firstScreen.current) {
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [screen]);

  // A double tap must not also press the button that just appeared.
  const lastStep = useRef(0);
  const step = (action: () => void) => {
    const now = performance.now();
    if (now - lastStep.current < 500) return;
    lastStep.current = now;
    action();
  };

  const update = (next: Progress) => {
    saveProgress(date, next);
    setProgress(next);
  };

  const submitWord = (attempt: string) =>
    step(() => {
      if (isWordDone(progress)) return;
      const wordSolved = attempt === puzzle.word;
      play(wordSolved ? 'good' : 'bad');
      update({
        ...progress,
        wordTries: progress.wordTries + 1,
        wordSolved,
      });
    });

  const answer = (option: string) =>
    step(() => {
      if (progress.expressionCorrect !== undefined) return;
      const expressionCorrect = option === puzzle.answer;
      play(expressionCorrect ? 'good' : 'bad');
      setPicked(option);
      update({ ...progress, expressionCorrect });
    });

  const answerQuestion = (option: string) =>
    step(() => {
      if (pickedAnswer !== null) return;
      const questionCorrect = option === puzzle.questionAnswer;
      play(questionCorrect ? 'good' : 'bad');
      setPickedAnswer(option);
      setResult(
        finishDay(date, {
          wordSolved: progress.wordSolved,
          wordTries: progress.wordTries,
          expressionCorrect: progress.expressionCorrect === true,
          questionCorrect,
        }),
      );
    });

  if (screen === 'result' && result) {
    return (
      <main ref={mainRef} tabIndex={-1} className="outline-none">
        <Result date={date} puzzle={puzzle} result={result} />
      </main>
    );
  }

  return (
    <main
      ref={mainRef}
      tabIndex={-1}
      className="min-h-[100dvh] bg-accent text-accent-foreground outline-none"
    >
      <div className="screen-pad mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col">
        <header className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="ارجع للبداية"
            data-testid="link-home"
            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-foreground text-card"
          >
            <ArrowRight className="size-6" aria-hidden="true" />
          </Link>
          <h1 className="font-display text-3xl">تحدي اليوم</h1>
          <span
            className="font-display ms-auto text-2xl"
            data-testid="text-puzzle-number"
          >
            رقم {digits(puzzle.number)}
          </span>
        </header>

        {screen === 'word' ? (
          <WordStep
            puzzle={puzzle}
            progress={progress}
            onSubmit={submitWord}
            onNext={() =>
              step(() => update({ ...progress, onExpression: true }))
            }
          />
        ) : screen === 'expression' ? (
          <ChoiceStep
            key="expression"
            step="الخطوة الثانية"
            lead="شو يعني"
            prompt={puzzle.expression}
            big
            options={puzzle.options}
            answer={puzzle.answer}
            picked={picked}
            answered={progress.expressionCorrect !== undefined}
            correct={progress.expressionCorrect === true}
            nextLabel="يلا عالسؤال الأخير"
            onPick={answer}
            onNext={() =>
              step(() => update({ ...progress, onQuestion: true }))
            }
          />
        ) : (
          <ChoiceStep
            key="question"
            step="الخطوة الثالثة والأخيرة"
            lead="سؤال عام"
            prompt={puzzle.question}
            options={puzzle.questionOptions}
            answer={puzzle.questionAnswer}
            picked={pickedAnswer}
            answered={pickedAnswer !== null}
            correct={pickedAnswer === puzzle.questionAnswer}
            nextLabel="شوف نتيجتك"
            onPick={answerQuestion}
            onNext={() => step(() => setShowResult(true))}
          />
        )}
      </div>
    </main>
  );
}

/* ---------- Step 1: put the letters in order ---------- */

function WordStep({
  puzzle,
  progress,
  onSubmit,
  onNext,
}: {
  puzzle: Puzzle;
  progress: Progress;
  onSubmit: (attempt: string) => void;
  onNext: () => void;
}) {
  const tiles = useMemo(
    () => buildTiles(puzzle.word, puzzle.scrambled),
    [puzzle],
  );
  // Tile positions rather than letters, so repeated letters stay distinct.
  const [placed, setPlaced] = useState<number[]>([]);
  const { wordTries, wordSolved } = progress;
  const done = isWordDone(progress);
  const full = placed.length === tiles.length;

  // Every counted try starts again from an empty tray.
  useEffect(() => setPlaced([]), [wordTries]);

  const place = (index: number) =>
    setPlaced((now) => (now.includes(index) ? now : [...now, index]));

  return (
    <>
      <div className="mt-7">
        <p className="font-semibold">الخطوة الأولى من تلاتة</p>
        <h2 className="font-display mt-1 text-5xl">لمّ الحروف</h2>
        <p className="mt-3 text-xl" data-testid="text-hint">
          <span className="font-bold text-destructive">الغمزة:</span>{' '}
          {puzzle.hint}
        </p>
      </div>

      <div
        key={wordTries}
        className={cn(
          'mt-6 overflow-hidden rounded-3xl bg-foreground text-card',
          wordTries > 0 && !done && 'wrong-shake',
        )}
      >
        <WovenBand />
        {done ? (
          <div className="px-4 py-7 text-center" role="status">
            <p className="text-lg font-semibold">
              {wordSolved ? 'لمّيتها! الكلمة هي' : 'خلصت المحاولات، والكلمة كانت'}
            </p>
            <p
              className="font-display pop-in mt-2 text-7xl text-background"
              data-testid="text-word-answer"
            >
              {puzzle.word}
            </p>
          </div>
        ) : (
          <ol
            className="flex justify-center gap-1.5 px-3 py-6"
            aria-label="ترتيبك"
          >
            {tiles.map((_, slot) => {
              const index = placed[slot];
              return (
                <li key={slot} className="h-16 min-w-0 max-w-16 flex-1">
                  {index === undefined ? (
                    <span
                      className="block h-full rounded-xl border-2 border-dashed border-card/50"
                      aria-hidden="true"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setPlaced((now) => now.filter((i) => i !== index))
                      }
                      aria-label={`شيل حرف ${tiles[index]}`}
                      data-testid={`button-slot-${slot}`}
                      className="font-display pop-in grid h-full w-full place-items-center rounded-xl bg-background text-4xl text-foreground focus-visible:outline-card"
                    >
                      {tiles[index]}
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {done ? (
        <div className="mt-auto pt-8">
          <button
            type="button"
            onClick={onNext}
            data-testid="button-to-expression"
            className={btn('red', 'min-h-16 w-full text-xl')}
          >
            يلا عالخطوة الثانية
          </button>
        </div>
      ) : (
        <>
          <div className="mt-4 flex min-h-7 items-center justify-between gap-4 font-semibold">
            <p role="status" data-testid="text-tries">
              {wordTries > 0 && 'مش هيك، رتّبها من جديد. '}
              {triesLeftText(MAX_WORD_TRIES - wordTries)}
            </p>
            <span className="flex shrink-0 gap-2" aria-hidden="true">
              {Array.from({ length: MAX_WORD_TRIES }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    'size-3.5 rotate-45 border-2 border-foreground',
                    i >= wordTries && 'bg-foreground',
                  )}
                />
              ))}
            </span>
          </div>

          <div
            className="my-auto flex flex-wrap justify-center gap-3 py-6"
            role="group"
            aria-label="الحروف"
          >
            {tiles.map((letter, index) => {
              const used = placed.includes(index);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => place(index)}
                  aria-disabled={used}
                  aria-label={`حرف ${letter}`}
                  data-testid={`button-letter-${index}`}
                  className={cn(
                    btn('cream', 'font-display size-[4.5rem] p-0 text-5xl'),
                    used &&
                      'pointer-events-none border-2 border-dashed border-foreground/40 bg-transparent text-transparent shadow-none',
                  )}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPlaced((now) => now.slice(0, -1))}
              disabled={placed.length === 0}
              data-testid="button-undo"
              className={btn('line', 'disabled:opacity-50')}
            >
              <Undo2 className="size-5 -scale-x-100" aria-hidden="true" />
              رجّع حرف
            </button>
            <button
              type="button"
              onClick={() => setPlaced([])}
              disabled={placed.length === 0}
              data-testid="button-clear"
              className={btn('line', 'disabled:opacity-50')}
            >
              <Eraser className="size-5" aria-hidden="true" />
              امسح الكل
            </button>
            <button
              type="button"
              onClick={() => onSubmit(placed.map((i) => tiles[i]).join(''))}
              disabled={!full}
              data-testid="button-check-word"
              className={btn(
                'red',
                'col-span-2 min-h-16 text-xl disabled:pointer-events-none disabled:bg-foreground/15 disabled:text-foreground/70 disabled:shadow-none',
              )}
            >
              {full ? 'هاي هي، شيّك' : 'كمّل الحروف'}
            </button>
          </div>
        </>
      )}
    </>
  );
}

/* ---------- Steps 2 and 3: pick one of four ---------- */

function ChoiceStep({
  step,
  lead,
  prompt,
  big,
  options,
  answer,
  picked,
  answered,
  correct,
  nextLabel,
  onPick,
  onNext,
}: {
  step: string;
  lead: string;
  prompt: string;
  big?: boolean;
  options: string[];
  answer: string;
  picked: string | null;
  answered: boolean;
  correct: boolean;
  nextLabel: string;
  onPick: (option: string) => void;
  onNext: () => void;
}) {
  return (
    <>
      <div className="mt-7">
        <p className="font-semibold">{step}</p>
        <h2 className="mt-1">
          <span className="font-display block text-3xl">{lead}</span>
          <span
            className={cn(
              'font-display mt-1 block !leading-tight text-primary',
              big ? 'text-[clamp(3.5rem,17vw,5.5rem)]' : 'text-4xl',
            )}
            data-testid="text-prompt"
          >
            {prompt}
          </span>
        </h2>
        <p className="mt-2 min-h-7 text-lg font-semibold" role="status">
          {!answered
            ? 'إلك محاولة وحدة، فكّر قبل ما تكبس.'
            : correct
              ? 'صح عليك!'
              : `لأ، الجواب: ${answer}`}
        </p>
      </div>

      <ul className="my-auto space-y-3 py-6">
        {options.map((option, index) => {
          const right = answered && option === answer;
          const wrong = answered && option === picked && !right;
          return (
            <li key={option}>
              <button
                type="button"
                onClick={() => onPick(option)}
                disabled={answered}
                data-testid={`button-option-${index}`}
                className={cn(
                  btn(
                    'cream',
                    'min-h-16 w-full justify-between text-start text-xl disabled:pointer-events-none',
                  ),
                  right && 'bg-secondary text-secondary-foreground',
                  wrong && 'bg-foreground text-card',
                  answered && !right && !wrong && 'opacity-60 shadow-none',
                )}
              >
                {option}
                {right && (
                  <Check
                    className="size-7 shrink-0"
                    strokeWidth={3}
                    aria-label="الجواب الصح"
                  />
                )}
                {wrong && (
                  <X
                    className="size-7 shrink-0"
                    strokeWidth={3}
                    aria-label="جوابك"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="min-h-16">
        {answered && (
          <button
            type="button"
            onClick={onNext}
            data-testid="button-show-result"
            className={btn('red', 'min-h-16 w-full text-xl')}
          >
            {nextLabel}
          </button>
        )}
      </div>
    </>
  );
}

/* ---------- Result ---------- */

const HEADLINES = ['بكرا بتعوّضها', 'بداية منيحة', 'مش بطّال!', 'يا سلام عليك!'];

const SHARE_MESSAGE: Partial<Record<ShareOutcome, string>> = {
  copied: 'انتسخت النتيجة. الصقها وين ما بدك.',
  failed: 'ما زبطت المشاركة. انسخ النتيجة من هون:',
};

function Result({
  date,
  puzzle,
  result,
}: {
  date: string;
  puzzle: Puzzle;
  result: DayResult;
}) {
  const [outcome, setOutcome] = useState<ShareOutcome | null>(null);
  const streak = currentStreak(date);
  const text = shareText(puzzle.number, result, streak);
  const parts = [
    result.wordSolved,
    result.expressionCorrect,
    ...(result.questionCorrect === undefined ? [] : [result.questionCorrect]),
  ];
  const right = parts.filter(Boolean).length;
  // Older two-step days top out on the best headline too.
  const score = right === parts.length ? 3 : right;

  const rows = [
    {
      id: 'word',
      title: puzzle.word,
      note: 'الكلمة',
      good: result.wordSolved,
      label: wordResultText(result),
    },
    {
      id: 'expression',
      title: puzzle.expression,
      note: `يعني: ${puzzle.answer}`,
      good: result.expressionCorrect,
      label: expressionResultText(result),
    },
    ...(result.questionCorrect === undefined
      ? []
      : [
          {
            id: 'question',
            title: puzzle.questionAnswer,
            note: puzzle.question,
            good: result.questionCorrect,
            label: result.questionCorrect ? 'صح' : 'غلط',
          },
        ]),
  ];

  return (
    <div className="min-h-[100dvh] md:grid md:grid-cols-2">
      <div className="relative md:order-2">
        <img
          src={DAILY_IMAGE}
          alt="شب مبسوط وماسك فنجان قهوة"
          className="h-[32dvh] min-h-52 w-full bg-accent object-cover object-[50%_22%] md:sticky md:top-0 md:h-[100dvh]"
        />
        <WovenBand className="absolute inset-x-0 bottom-0 translate-y-1/2 md:translate-y-0" />
        <Link
          href="/"
          aria-label="ارجع للبداية"
          data-testid="link-home"
          className="absolute start-5 top-[max(1rem,env(safe-area-inset-top))] grid size-12 place-items-center rounded-2xl bg-foreground text-card"
        >
          <ArrowRight className="size-6" aria-hidden="true" />
        </Link>
      </div>

      <div className="screen-pad mx-auto flex w-full max-w-xl flex-col !pt-8 md:justify-center md:px-10">
        <p className="text-lg font-semibold" data-testid="text-puzzle-number">
          تحدي اليوم رقم {digits(puzzle.number)}
        </p>
        <h1
          className="font-display mt-1 text-6xl text-primary"
          data-testid="text-result"
        >
          {HEADLINES[score]}
        </h1>

        <div className="mt-5 overflow-hidden rounded-3xl bg-card">
          <ul className="divide-y divide-foreground/15 px-5">
            {rows.map((row) => (
              <li
                key={row.id}
                className="flex items-center justify-between gap-4 py-4"
                data-testid={`row-result-${row.id}`}
              >
                <div className="min-w-0">
                  <p className="font-display text-3xl">{row.title}</p>
                  <p className="text-muted-foreground">{row.note}</p>
                </div>
                <p
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 text-sm font-bold',
                    row.good ? 'text-secondary' : 'text-primary',
                  )}
                >
                  {row.good ? (
                    <Check className="size-5" strokeWidth={3} aria-hidden="true" />
                  ) : (
                    <X className="size-5" strokeWidth={3} aria-hidden="true" />
                  )}
                  {row.label}
                </p>
              </li>
            ))}
          </ul>
          {streak > 0 && (
            <p
              className="flex items-baseline gap-2 bg-secondary px-5 py-4 text-secondary-foreground"
              data-testid="text-streak"
            >
              <span className="font-display text-4xl">{daysText(streak)}</span>
              <span className="font-semibold">
                {streak === 1 ? 'والسلسلة بلّشت' : 'ورا بعض، لا تقطعها'}
              </span>
            </p>
          )}
        </div>

        <p className="mt-4">التحدي الجديد بنزل نص الليل بتوقيت عمّان.</p>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={async () => {
              setOutcome(null);
              setOutcome(await shareResult(text));
            }}
            data-testid="button-share"
            className={btn('red', 'min-h-16 w-full text-xl')}
          >
            {outcome === 'copied' ? (
              <Check className="size-6" strokeWidth={3} aria-hidden="true" />
            ) : (
              <Share2 className="size-6" aria-hidden="true" />
            )}
            {outcome === 'copied' ? 'انتسخت!' : 'تحدّى صحابك'}
          </button>
          <p
            role="status"
            className={cn(
              'text-center font-semibold',
              !(outcome && SHARE_MESSAGE[outcome]) && 'sr-only',
            )}
            data-testid="status-share"
          >
            {outcome && SHARE_MESSAGE[outcome]}
          </p>
          {outcome === 'failed' && (
            <textarea
              readOnly
              rows={6}
              value={text}
              onFocus={(event) => event.currentTarget.select()}
              aria-label="نص النتيجة للنسخ"
              data-testid="input-share-text"
              className="w-full resize-none rounded-2xl border-2 border-foreground bg-card p-4 text-base"
            />
          )}
          <Link
            href="/lamma"
            data-testid="link-play-lamma"
            className={btn('ink', 'w-full')}
          >
            العيلة حواليك؟ العبوا سوا
          </Link>
        </div>
      </div>
    </div>
  );
}
