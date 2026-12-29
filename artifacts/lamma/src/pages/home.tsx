import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Link } from 'wouter';
import { WovenBand } from '@/components/lamma/woven';
import { ammanDate } from '@/lib/daily';
import {
  currentStreak,
  daysText,
  getResult,
  loadProgress,
} from '@/lib/daily-session';
import { HERO_IMAGE } from '@/lib/lamma';

/** One line about where today's challenge stands on this phone. */
function dailyStatus() {
  const today = ammanDate();
  const streak = currentStreak(today);
  if (getResult(today)) {
    return {
      done: true,
      text:
        streak > 1
          ? `خلّصته اليوم، وصرت ${daysText(streak)} ورا بعض`
          : 'خلّصته اليوم. شوف نتيجتك',
    };
  }
  if (loadProgress(today).wordTries > 0) {
    return { done: false, text: 'بلّشته وما خلّصته. كمّله' };
  }
  return {
    done: false,
    text:
      streak > 0
        ? `إلك ${daysText(streak)} ورا بعض، لا تقطعها`
        : 'لحالك مع فنجان القهوة. تحدي جديد كل يوم',
  };
}

export default function Home() {
  const [revealed, setRevealed] = useState(false);
  const [daily] = useState(dailyStatus);

  return (
    <main className="min-h-[100dvh] md:grid md:grid-cols-2">
      <div className="md:sticky md:top-0 md:order-2 md:h-[100dvh]">
        <img
          src={HERO_IMAGE}
          alt="عيلة أردنية قاعدة حوالين سدر المنسف وبتمرّر التلفون"
          className="h-[36dvh] min-h-56 w-full bg-primary object-cover object-center md:h-full"
        />
        <WovenBand className="md:absolute md:inset-x-0 md:bottom-0" />
      </div>

      <div className="screen-pad mx-auto flex w-full max-w-xl flex-col md:justify-center md:px-10">
        <h1 className="font-display text-[clamp(5.5rem,27vw,9rem)] !leading-[0.95] text-primary">
          اللمّة
        </h1>
        <p className="font-display mt-1 text-3xl sm:text-4xl">
          خلّصتوا المنسف؟ دوّروا التلفون.
        </p>
        <p className="mt-2 text-lg">
          تلفون واحد وفريقين، والخسران عليه الشاي.
        </p>

        <Link
          href="/lamma"
          data-testid="link-play-lamma"
          className="mt-5 flex items-center justify-between gap-4 rounded-3xl bg-primary p-5 text-primary-foreground shadow-[inset_0_-7px_0_rgb(48_18_31/0.22)] transition-transform hover:-translate-y-1 active:translate-y-0.5"
        >
          <div>
            <div className="font-display text-4xl">يلا نلعب</div>
            <div className="mt-1">أمثال وتمثيل وكلام ممنوع، للعيلة كلها</div>
          </div>
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-background text-foreground">
            <ArrowLeft className="size-7" strokeWidth={3} aria-hidden="true" />
          </div>
        </Link>

        <Link
          href="/daily"
          data-testid="link-play-daily"
          className="mt-3 flex items-center justify-between gap-4 rounded-3xl bg-accent px-5 py-4 text-accent-foreground shadow-[inset_0_-6px_0_rgb(48_18_31/0.16)] transition-transform hover:-translate-y-1 active:translate-y-0.5"
        >
          <div>
            <div className="font-display text-3xl">تحدي اليوم</div>
            <div className="mt-1" data-testid="text-daily-status">
              {daily.text}
            </div>
          </div>
          <div className="grid size-12 shrink-0 place-items-center rounded-full bg-foreground text-card">
            {daily.done ? (
              <Check className="size-6" strokeWidth={3} aria-hidden="true" />
            ) : (
              <ArrowLeft className="size-6" strokeWidth={3} aria-hidden="true" />
            )}
          </div>
        </Link>

        <section className="mt-9" aria-labelledby="taste-title">
          <h2 id="taste-title" className="font-semibold">
            عالسريع، كمّلها:
          </h2>
          <button
            type="button"
            onClick={() => setRevealed(true)}
            disabled={revealed}
            data-testid="button-reveal-taste"
            className="mt-1 block w-full text-start"
            aria-live="polite"
          >
            <span className="font-display block text-4xl">
              اللي ما بعرف الصقر
            </span>
            {revealed ? (
              <span className="font-display pop-in mt-1 block text-5xl text-primary">
                بشويه!
              </span>
            ) : (
              <span className="mt-2 inline-block rounded-xl bg-foreground px-5 py-2.5 font-semibold text-card">
                اكبسوا واكشفوا الباقي
              </span>
            )}
          </button>
        </section>

        <section
          className="mt-9 flex items-center justify-between gap-4 border-t-2 border-foreground/20 py-4"
          data-testid="status-mode-friends"
        >
          <div>
            <h2 className="font-display text-2xl">مع الصحاب</h2>
            <p className="text-muted-foreground">
              كل واحد بداره، واللعبة وحدة.
            </p>
          </div>
          <span className="shrink-0 rounded-full border-2 border-foreground px-3 py-1 text-sm font-bold">
            قريباً
          </span>
        </section>
      </div>
    </main>
  );
}
