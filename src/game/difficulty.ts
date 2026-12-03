import { hasOverlap } from "./overlap";
import { requiredBookings } from "./progress";
import type { SolveResult } from "./solver";
import type { Level } from "./types";

export type Difficulty = "easy" | "medium" | "hard";

export const DIFFICULTIES: readonly Difficulty[] = ["easy", "medium", "hard"];

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** Display name, e.g. "Hard". A null rating means the level has no solution. */
export function difficultyLabel(difficulty: Difficulty | null): string {
  return difficulty === null ? "Unsolvable" : DIFFICULTY_LABELS[difficulty];
}

/** Cells of the grid that are not under maintenance. */
export function usableCells(level: Level): number {
  let free = 0;
  for (const room of level.rooms) {
    for (let slot = 0; slot < level.slotCount; slot++) {
      if (!hasOverlap({ start: slot, end: slot + 1 }, room.blocked)) free++;
    }
  }
  return free;
}

/** Share of the usable cells that the required cards will fill (1 = completely full). */
export function fillRatio(level: Level): number {
  const usable = usableCells(level);
  if (usable === 0) return 0;
  const used = requiredBookings(level).reduce((sum, booking) => sum + booking.duration, 0);
  return used / usable;
}

/**
 * Rates a level from the solver's result. Points:
 *   solutions: exactly 1 -> 4, up to 3 -> 3, up to 16 -> 2, up to 100 -> 1, more -> 0
 *   fill ratio: 95% or more -> 2, 80% or more -> 1
 *   move limit with 2 or fewer spare moves -> 1
 *   has a priority card -> 1
 * 0-3 points is easy, 4-5 is medium, 6 or more is hard.
 * Returns null if the level has no solution at all.
 */
export function rateDifficulty(level: Level, result: SolveResult): Difficulty | null {
  if (result.count === 0) return null;

  const required = requiredBookings(level);
  let points = 0;

  if (result.count === 1) points += 4;
  else if (result.count <= 3) points += 3;
  else if (result.count <= 16) points += 2;
  else if (result.count <= 100) points += 1;

  const fill = fillRatio(level);
  if (fill >= 0.95) points += 2;
  else if (fill >= 0.8) points += 1;

  if (level.moveLimit !== undefined && level.moveLimit - required.length <= 2) points += 1;
  if (required.some((booking) => booking.priority)) points += 1;

  if (points <= 3) return "easy";
  if (points <= 5) return "medium";
  return "hard";
}