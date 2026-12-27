import { Link } from 'wouter';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { btn } from './btn';

interface LeaveDialogProps {
  open: boolean;
  onResume: () => void;
  onEnd: () => void;
}

export function LeaveDialog({ open, onResume, onEnd }: LeaveDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onResume()}>
      <AlertDialogContent className="w-[calc(100%-2.5rem)] max-w-sm gap-3 rounded-3xl border-0 bg-card p-6 text-center">
        <AlertDialogTitle className="font-display text-4xl font-normal">
          وقّفنا اللعب
        </AlertDialogTitle>
        <AlertDialogDescription className="mb-2 text-base text-muted-foreground">
          كل إشي واقف بمكانه. بتكمّلوا ولا بكفّي؟
        </AlertDialogDescription>
        <button
          type="button"
          onClick={onResume}
          data-testid="button-resume"
          className={btn('red')}
        >
          كمّلوا لعب
        </button>
        <button
          type="button"
          onClick={onEnd}
          data-testid="button-end-early"
          className={btn('sun')}
        >
          بكفّي، احسبوا النتيجة
        </button>
        <Link
          href="/lamma"
          data-testid="link-leave-match"
          className="flex min-h-12 items-center justify-center font-semibold underline underline-offset-8"
        >
          اطلعوا بدون نتيجة
        </Link>
      </AlertDialogContent>
    </AlertDialog>
  );
}
