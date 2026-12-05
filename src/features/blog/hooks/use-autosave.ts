import { useCallback, useEffect, useRef, useState } from 'react';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

interface Options<T> {
  value: T;
  /** Return a Promise from the actual save call. */
  onSave: (value: T) => Promise<void>;
  delay?: number;
  enabled?: boolean;
}

/**
 * Debounced autosave. Only triggers when value actually changes relative to
 * the last successfully saved value. On error, surfaces SaveState='error'
 * and does NOT mark as saved, so the caller can retry manually.
 */
export function useAutosave<T>({ value, onSave, delay = 4000, enabled = true }: Options<T>) {
  const [state, setState] = useState<SaveState>('idle');
  const [lastSaved, setLastSaved] = useState<T | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = useRef(false);

  const flush = useCallback(async () => {
    if (inflight.current) return;
    inflight.current = true;
    setState('saving');
    try {
      await onSave(value);
      setLastSaved(value);
      setState('saved');
    } catch {
      setState('error');
    } finally {
      inflight.current = false;
    }
  }, [onSave, value]);

  useEffect(() => {
    if (!enabled) return;
    if (lastSaved !== null && JSON.stringify(value) === JSON.stringify(lastSaved)) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flush(); }, delay);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [value, lastSaved, delay, enabled, flush]);

  const manualSave = useCallback(() => flush(), [flush]);

  return { state, manualSave };
}
