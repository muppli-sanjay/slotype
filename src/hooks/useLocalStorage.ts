import { useEffect, useState } from "react";

function readStored<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback; // corrupt JSON, or storage is blocked
  }
}

/**
 * Like useState, but the value is saved in localStorage under `key`.
 * `isValid` checks what was stored, so old or tampered data can't crash the game.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => readStored(key, initialValue, isValid));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked (e.g. private mode): the game keeps working unsaved.
    }
  }, [key, value]);

  return [value, setValue] as const;
}