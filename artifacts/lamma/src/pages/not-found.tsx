import { Link } from 'wouter';
import { btn } from '@/components/lamma/btn';
import { WovenBand } from '@/components/lamma/woven';

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col">
      <WovenBand />
      <div className="screen-pad mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <h1 className="font-display text-6xl text-primary">ضيّعتوا الدار؟</h1>
        <p className="mt-3 text-xl">
          هالصفحة مش موجودة. ارجعوا، القعدة من هون.
        </p>
        <Link
          href="/"
          data-testid="link-home"
          className={btn('red', 'mt-8 self-start')}
        >
          رجّعوني عاللمّة
        </Link>
      </div>
    </main>
  );
}
