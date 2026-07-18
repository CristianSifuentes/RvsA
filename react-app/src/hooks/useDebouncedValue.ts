// Custom hook #1: debounce a changing value.
//
// This is the purest example of what a custom hook IS: a function that closes
// over React's own primitives (useState/useEffect) and packages a *stateful
// behavior* for reuse. Angular has no true twin for this — a service can hold
// the logic (RxJS `debounceTime`) but it cannot hook into a component's
// lifecycle "from the outside" the way this function does. That asymmetry is
// the single most important thing to understand when translating between the
// frameworks (see Concept Translator → "Custom hooks").

import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Cleanup runs before every re-run AND on unmount: each keystroke cancels
    // the previous timer. In RxJS this whole hook is one operator:
    //   search$.pipe(debounceTime(300))
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
