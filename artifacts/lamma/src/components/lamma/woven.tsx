import { useId } from 'react';
import type { TeamIndex } from '@/lib/lamma';
import { cn } from '@/lib/utils';

const INK = 'hsl(var(--foreground))';
const CREAM = 'hsl(var(--card))';
const SUN = 'hsl(var(--background))';
const RED = 'hsl(var(--primary))';
const TEAL = 'hsl(var(--secondary))';

/** Full-bleed Bedouin weave that hides the card until the right hands have it. */
export function WovenCover({ team }: { team: TeamIndex }) {
  const id = useId();
  const base = team === 0 ? RED : TEAL;
  return (
    <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={id} width="96" height="176" patternUnits="userSpaceOnUse">
          <rect width="96" height="176" fill={base} />
          <rect width="96" height="12" fill={INK} />
          <rect y="17" width="96" height="4" fill={CREAM} />
          <path d="M48 28 96 52 48 76 0 52Z" fill={INK} />
          <path d="M48 37 78 52 48 67 18 52Z" fill={CREAM} />
          <path d="M48 45 62 52 48 59 34 52Z" fill={base} />
          <rect y="83" width="96" height="4" fill={CREAM} />
          <rect y="92" width="96" height="52" fill={INK} />
          <path d="M0 138 24 100 48 138ZM48 138 72 100 96 138Z" fill={SUN} />
          <path d="M12 138 24 119 36 138ZM60 138 72 119 84 138Z" fill={base} />
          <path
            d="M0 152h16v12H0zM32 152h16v12H32zM64 152h16v12H64z"
            fill={CREAM}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Slim woven trim used as an edge between areas. */
export function WovenBand({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg className={cn('block h-7 w-full', className)} aria-hidden="true">
      <defs>
        <pattern id={id} width="56" height="28" patternUnits="userSpaceOnUse">
          <rect width="56" height="28" fill={INK} />
          <path d="M0 24 14 4 28 24Z" fill={RED} />
          <path d="M28 24 42 4 56 24Z" fill={CREAM} />
          <path d="M7 24 14 14 21 24Z" fill={CREAM} />
          <path d="M35 24 42 14 49 24Z" fill={RED} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
