import { cn } from '@/lib/utils';

const variants = {
  red: 'bg-primary text-primary-foreground',
  sun: 'bg-background text-foreground',
  ink: 'bg-foreground text-card',
  cream: 'bg-card text-foreground',
  line: 'border-2 border-current bg-transparent shadow-none',
};

/** Shared look for buttons and links: chunky, with a pressed lower edge. */
export const btn = (variant: keyof typeof variants, className?: string) =>
  cn(
    'flex min-h-14 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-lg font-bold',
    'shadow-[inset_0_-5px_0_rgb(48_18_31/0.2)] transition-transform duration-100 hover:-translate-y-0.5 active:translate-y-0.5',
    variants[variant],
    className,
  );
