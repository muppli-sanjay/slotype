import type { Difficulty } from "./difficulty";
import { generateForDifficulty, type RatedPuzzle } from "./puzzles";

/** A date as a number: 2026-12-01 becomes 20261201. Also used as the puzzle's seed and level id. */
export type DateKey = number;

/** Today's date (in the player's own time zone) as a DateKey. */
export function getDateKey(date: Date = new Date()): DateKey {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

/** 20261201 -> "2026-12-01". */
export function formatDateKey(key: DateKey): string {
  const year = Math.floor(key / 10000);
  const month = Math.floor(key / 100) % 100;
  const day = key % 100;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Easier early in the week, harder at the weekend. */
export function dailyDifficulty(key: DateKey): Difficulty {
  const year = Math.floor(key / 10000);
  const month = Math.floor(key / 100) % 100;
  const day = key % 100;
  const weekday = new Date(year, month - 1, day).getDay(); // 0 = Sunday ... 6 = Saturday
  if (weekday === 1 || weekday === 2) return "easy";
  if (weekday === 3 || weekday === 4) return "medium";
  return "hard";
}

const cache = new Map<DateKey, RatedPuzzle>();

/** The puzzle for a given day. Everyone gets the same one, and it is only built once per session. */
export function getDailyPuzzle(key: DateKey): RatedPuzzle {
  const cached = cache.get(key);
  if (cached) return cached;
  const puzzle = generateForDifficulty(dailyDifficulty(key), key, key, `Daily Puzzle ${formatDateKey(key)}`);
  cache.set(key, puzzle);
  return puzzle;
}