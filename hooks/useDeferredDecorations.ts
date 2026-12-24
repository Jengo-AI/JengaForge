import { useEffect, useState } from 'react';

// Decorative graphics must never compete with narrow-screen, reduced-motion, or
// initial app loading. Defer on capable desktops and clean up on preference changes.
export function useDeferredDecorations(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const eligible = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference) and (pointer: fine)');
    let timer: number | undefined;
    let idle: number | undefined;
    const cancel = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      if (idle !== undefined && window.cancelIdleCallback) window.cancelIdleCallback(idle);
    };
    const schedule = () => {
      cancel();
      if (!eligible.matches) {
        setVisible(false);
        return;
      }
      timer = window.setTimeout(() => {
        if (window.requestIdleCallback) idle = window.requestIdleCallback(() => setVisible(eligible.matches), { timeout: 2000 });
        else setVisible(eligible.matches);
      }, 1200);
    };
    schedule();
    eligible.addEventListener('change', schedule);
    return () => {
      cancel();
      eligible.removeEventListener('change', schedule);
    };
  }, []);
  return visible;
}
