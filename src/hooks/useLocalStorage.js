import { useState, useEffect, useCallback } from 'react';

function readFromStorage(key, fallbackValue) {
  if (typeof window === 'undefined') return fallbackValue;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readFromStorage(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota / privacy mode write errors gracefully
    }
  }, [key, value]);

  const setStoredValue = useCallback((nextValue) => {
    setValue((prev) => (typeof nextValue === 'function' ? nextValue(prev) : nextValue));
  }, []);

  return [value, setStoredValue];
}
