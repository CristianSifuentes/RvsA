// Testing a custom hook: renderHook mounts it inside a throwaway component,
// because hooks CANNOT run outside a component — they are lifecycle-coupled.
// The Angular counterpart (a service with debounceTime) is just a class you
// can `new` up or inject; its tests need fakeAsync/tick for the same
// virtual-time control that vi.useFakeTimers gives us here.

import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from './useDebouncedValue';

describe('useDebouncedValue', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useDebouncedValue('a', 300));
    expect(result.current).toBe('a');
  });

  it('only exposes the new value after the delay', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'ab' });
    expect(result.current).toBe('a'); // not yet

    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe('ab');
  });

  it('restarts the timer on every change (true debounce, not throttle)', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'ab' });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: 'abc' }); // resets the 300ms window
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe('a'); // still the original

    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe('abc'); // intermediate 'ab' was never exposed
  });
});
