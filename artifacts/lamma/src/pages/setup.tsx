import { useRef } from 'react';
import { ArrowLeft, ArrowRight, Shuffle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'wouter';
import { WovenBand } from '@/components/lamma/woven';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  DEFAULT_SETUP,
  GAMES,
  LEVELS,
  NAME_PAIRS,
  TURN_OPTIONS,
  getSetup,
  saveSetup,
  turnsText,
  type GameId,
  type Setup,
} from '@/lib/lamma';
import { cn } from '@/lib/utils';

const TEAM_FIELDS = [
  { name: 'teamA', label: 'الفريق الأول', color: 'bg-primary' },
  { name: 'teamB', label: 'الفريق الثاني', color: 'bg-secondary' },
] as const;

const clean = (values: Setup): Setup => ({
  teamA: values.teamA.trim() || DEFAULT_SETUP.teamA,
  teamB: values.teamB.trim() || DEFAULT_SETUP.teamB,
  turns: values.turns,
  level: values.level,
});

export default function SetupPage() {
  const [, setLocation] = useLocation();
  const form = useForm<Setup>({ defaultValues: getSetup() });
  const turns = form.watch('turns');
  const level = form.watch('level');
  const pair = useRef(0);

  const suggestNames = () => {
    pair.current = (pair.current + 1) % NAME_PAIRS.length;
    const [a, b] = NAME_PAIRS[pair.current];
    form.setValue('teamA', a);
    form.setValue('teamB', b);
    form.clearErrors();
  };

  const startGame = (game: GameId) =>
    form.handleSubmit((values) => {
      saveSetup(clean(values));
      setLocation(`/lamma/${game}`);
    })();

  return (
    <main className="min-h-[100dvh]">
      <div className="screen-pad mx-auto w-full max-w-5xl">
        <header className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="ارجعوا للبداية"
            data-testid="link-home"
            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-foreground text-card"
          >
            <ArrowRight className="size-6" aria-hidden="true" />
          </Link>
          <h1 className="font-display text-4xl sm:text-5xl">
            مين ضد مين؟
          </h1>
        </header>

        <Form {...form}>
          <form
            className="mt-5 grid gap-8 md:grid-cols-[5fr_7fr] md:gap-12"
            onSubmit={(event) => {
              event.preventDefault();
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <div className="space-y-7">
              <section>
                <div className="overflow-hidden rounded-3xl">
                  {TEAM_FIELDS.map((team) => (
                    <FormField
                      key={team.name}
                      control={form.control}
                      name={team.name}
                      rules={{
                        validate: () => {
                          const { teamA, teamB } = clean(form.getValues());
                          return (
                            teamA !== teamB ||
                            'الاسمين زي بعض، غيّروا واحد منهم'
                          );
                        },
                      }}
                      render={({ field }) => (
                        <FormItem
                          className={cn(
                            'space-y-0 px-5 py-4 text-card',
                            team.color,
                          )}
                        >
                          <FormLabel className="text-base !text-card">
                            {team.label}
                          </FormLabel>
                          <FormControl>
                            <input
                              {...field}
                              maxLength={18}
                              autoComplete="off"
                              enterKeyHint="done"
                              placeholder={DEFAULT_SETUP[team.name]}
                              data-testid={`input-${team.name}`}
                              className="font-display block w-full rounded-none border-b-2 border-card/50 bg-transparent py-1 text-4xl text-card outline-none placeholder:text-card/50 focus:border-background"
                            />
                          </FormControl>
                          <FormMessage className="pt-2 text-base font-semibold !text-background" />
                        </FormItem>
                      )}
                    />
                  ))}
                  <WovenBand />
                </div>
                <button
                  type="button"
                  onClick={suggestNames}
                  data-testid="button-suggest-names"
                  className="mt-2 flex min-h-12 items-center gap-2 font-semibold"
                >
                  <Shuffle className="size-5" aria-hidden="true" />
                  اقترحولنا أسماء ثانية
                </button>
              </section>

              <fieldset>
                <legend className="font-display text-2xl">
                  كم دور لكل فريق؟
                </legend>
                <div className="mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1.5">
                  {TURN_OPTIONS.map((option) => (
                    <label
                      key={option}
                      className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl text-center text-sm font-bold has-[:checked]:bg-foreground has-[:checked]:text-card has-[:focus-visible]:outline-3 sm:text-base"
                    >
                      <input
                        type="radio"
                        name="turns"
                        className="sr-only"
                        checked={turns === option}
                        onChange={() => form.setValue('turns', option)}
                        data-testid={`radio-turns-${option}`}
                      />
                      {turnsText(option)}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="font-display text-2xl">
                  قديش بدكم الصعوبة؟
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1.5">
                  {LEVELS.map((option) => (
                    <label
                      key={option.id}
                      className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl text-center font-bold has-[:checked]:bg-foreground has-[:checked]:text-card has-[:focus-visible]:outline-3"
                    >
                      <input
                        type="radio"
                        name="level"
                        className="sr-only"
                        checked={level === option.id}
                        onChange={() => form.setValue('level', option.id)}
                        data-testid={`radio-level-${option.id}`}
                      />
                      {option.name}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <section>
              <h2 className="font-display text-3xl">شو بدكم تلعبوا؟</h2>
              <div className="mt-3 space-y-3">
                {GAMES.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => void startGame(game.id)}
                    data-testid={`button-game-${game.id}`}
                    className="flex w-full items-stretch overflow-hidden rounded-3xl bg-card text-start transition-transform hover:-translate-y-1 active:translate-y-0.5"
                  >
                    <img
                      src={game.image}
                      alt=""
                      className={cn(
                        'w-32 shrink-0 self-stretch object-cover sm:w-44',
                        'aspect-square',
                        game.imageBg,
                      )}
                    />
                    <span className="flex min-w-0 flex-1 flex-col justify-center gap-1 px-4 py-4">
                      <span className="font-display text-[1.7rem] sm:text-3xl">
                        {game.name}
                      </span>
                      <span className="text-muted-foreground">
                        {game.tagline}
                      </span>
                    </span>
                    <ArrowLeft
                      className="me-4 size-6 shrink-0 self-center text-primary"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </section>
          </form>
        </Form>
      </div>
    </main>
  );
}
