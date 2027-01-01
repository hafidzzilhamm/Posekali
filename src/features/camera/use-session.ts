"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Runs a countdown before each shot. `shoot` is awaited, so slow phones never overlap shots. */
export function useSession(shoot: () => Promise<void>) {
  const [count, setCount] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const run = useRef(0);

  const cancel = useCallback(() => {
    run.current++;
    setCount(null);
    setLeft(0);
  }, []);

  const begin = useCallback(
    async (shots: number, seconds: number) => {
      const mine = ++run.current;
      for (let shot = 0; shot < shots; shot++) {
        setLeft(shots - shot);
        for (let s = seconds; s > 0; s--) {
          setCount(s);
          await new Promise((resolve) => setTimeout(resolve, 1000));
          if (run.current !== mine) return;
        }
        setCount(0);
        await shoot();
        if (run.current !== mine) return;
      }
      setCount(null);
      setLeft(0);
    },
    [shoot],
  );

  // Leaving the page cancels the session. Next.js keeps visited pages mounted but hidden,
  // so the state has to be reset too, not only the timer.
  useEffect(() => cancel, [cancel]);

  return { running: count !== null, count, left, begin, cancel };
}
