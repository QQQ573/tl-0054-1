import { useState, useEffect, useRef } from 'react';

export function usePerformance() {
  const [fps, setFps] = useState(0);
  const frameTimes = useRef<number[]>([]);
  const lastTime = useRef<number>(0);
  const rafId = useRef<number>(0);

  useEffect(() => {
    let running = true;

    const tick = (time: number) => {
      if (!running) return;

      if (lastTime.current > 0) {
        const delta = time - lastTime.current;
        frameTimes.current.push(delta);

        if (frameTimes.current.length > 60) {
          frameTimes.current.shift();
        }

        const avg = frameTimes.current.reduce((a, b) => a + b, 0) / frameTimes.current.length;
        setFps(Math.round(1000 / avg));
      }

      lastTime.current = time;
      rafId.current = requestAnimationFrame(tick);
    };

    rafId.current = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  return { fps };
}
