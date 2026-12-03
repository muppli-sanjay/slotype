import type { SavedProgress } from "./saveData";
import type { Level } from "./types";

/** Level 1 is always open. Every other level opens once the previous one has a saved result. */
export function isLevelUnlocked(
  levels: readonly Level[],
  progress: SavedProgress,
  index: number,
): boolean {
  if (index < 0 || index >= levels.length) return false;
  if (index === 0) return true;

  const previous = levels[index - 1];
  return previous !== undefined && progress.levels[String(previous.id)] !== undefined;
}

/** Stars earned across the given levels (stale saved levels that no longer exist are ignored). */
export function totalStars(levels: readonly Level[], progress: SavedProgress): number {
  return levels.reduce((sum, level) => sum + (progress.levels[String(level.id)]?.stars ?? 0), 0);
}