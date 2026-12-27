import { X } from 'lucide-react';
import { digits, type TeamIndex } from '@/lib/lamma';
import { cn } from '@/lib/utils';

interface ScoreBarProps {
  names: [string, string];
  scores: [number, number];
  active: TeamIndex;
  onLeave: () => void;
}

export function ScoreBar({ names, scores, active, onLeave }: ScoreBarProps) {
  return (
    <header className="flex items-stretch gap-2">
      {([0, 1] as const).map((team) => (
        <div
          key={team}
          className={cn(
            'flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl px-3 py-2',
            team === active
              ? 'bg-card text-foreground'
              : 'bg-foreground text-card',
          )}
          data-testid={`status-score-${team}`}
        >
          <span className="truncate text-sm font-semibold">{names[team]}</span>
          <span dir="ltr" className="font-display text-2xl">
            {digits(scores[team])}
          </span>
        </div>
      ))}
      <button
        type="button"
        onClick={onLeave}
        aria-label="وقّفوا اللعبة"
        data-testid="button-open-leave"
        className="grid w-12 shrink-0 place-items-center rounded-2xl bg-foreground text-card"
      >
        <X className="size-6" aria-hidden="true" />
      </button>
    </header>
  );
}
