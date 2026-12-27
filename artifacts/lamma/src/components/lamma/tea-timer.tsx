import { useId } from 'react';
import { digits } from '@/lib/lamma';
import { cn } from '@/lib/utils';

interface TeaTimerProps {
  secondsLeft: number;
  fraction: number;
}

/** A glass of tea that drains as the turn runs out. */
export function TeaTimer({ secondsLeft, fraction }: TeaTimerProps) {
  const id = useId();
  const hurry = secondsLeft <= 10;
  return (
    <div
      className="flex items-center justify-center gap-4"
      role="timer"
      aria-label={`باقي ${digits(secondsLeft)} ثانية`}
    >
      <svg
        viewBox="0 0 64 86"
        className={cn('h-24 w-auto', hurry && 'hurry')}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={id}>
            <path d="M8 4 14 76q.5 6 6 6h24q5.5 0 6-6L56 4Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>
          <rect width="64" height="86" fill="hsl(var(--card) / 0.28)" />
          <g style={{ transform: `translateY(${(1 - fraction) * 68}px)` }}>
            <rect y="16" width="64" height="72" fill="hsl(18 85% 38%)" />
            <rect y="16" width="64" height="5" fill="hsl(28 90% 56%)" />
          </g>
          <rect x="17" y="10" width="5" height="60" rx="2.5" fill="hsl(var(--card) / 0.4)" />
        </g>
        <path
          d="M8 4 14 76q.5 6 6 6h24q5.5 0 6-6L56 4Z"
          fill="none"
          stroke="hsl(var(--card))"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="font-display min-w-[2ch] text-center text-8xl tabular-nums"
        data-testid="text-timer"
      >
        {digits(secondsLeft)}
      </span>
    </div>
  );
}
