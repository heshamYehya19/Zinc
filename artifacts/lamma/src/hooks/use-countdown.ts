import { useEffect, useRef, useState } from 'react';

/**
 * Counts real elapsed time, so a throttled interval cannot stretch the turn.
 * Pauses when `running` is false and is torn down on unmount.
 */
export function useCountdown(
  seconds: number,
  running: boolean,
  onDone: () => void,
) {
  const left = useRef(seconds * 1000);
  const [ms, setMs] = useState(left.current);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!running || left.current <= 0) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      left.current = Math.max(0, left.current - (now - last));
      last = now;
      setMs(left.current);
      if (left.current <= 0) {
        window.clearInterval(id);
        onDoneRef.current();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  return { secondsLeft: Math.ceil(ms / 1000), fraction: ms / (seconds * 1000) };
}
