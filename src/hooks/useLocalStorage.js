import { useEffect, useRef, useState } from 'react';

const canUseDom = typeof window !== 'undefined';

const safelyParse = (raw, fallback) => {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

export const useLocalStorage = (key, initialValue, options = {}) => {
  const debounceMs = options.debounceMs ?? 300;
  const initialRef = useRef(initialValue);

  const [value, setValue] = useState(() => {
    if (!canUseDom) {
      return initialRef.current;
    }

    const stored = window.localStorage.getItem(key);
    if (stored === null) {
      return initialRef.current;
    }

    if (typeof initialRef.current === 'string') {
      return stored;
    }

    if (typeof initialRef.current === 'number') {
      const parsed = Number(stored);
      return Number.isFinite(parsed) ? parsed : initialRef.current;
    }

    if (typeof initialRef.current === 'boolean') {
      return stored === 'true';
    }

    return safelyParse(stored, initialRef.current);
  });

  useEffect(() => {
    if (!canUseDom) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      try {
        if (typeof value === 'string') {
          window.localStorage.setItem(key, value);
          return;
        }

        if (typeof value === 'number' || typeof value === 'boolean') {
          window.localStorage.setItem(key, String(value));
          return;
        }

        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignore quota or privacy mode errors.
      }
    }, debounceMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [debounceMs, key, value]);

  return [value, setValue];
};
