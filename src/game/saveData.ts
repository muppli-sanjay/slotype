/** The best result a player has achieved on one level. */
export type LevelRecord = { stars: 1 | 2 | 3; moves: number; seconds: number };

/** What we store in localStorage. `version` lets us change the format later. */
export type SavedProgress = { version: 1; levels: Record<string, LevelRecord> };

export const emptyProgress: SavedProgress = { version: 1, levels: {} };

function isLevelRecord(value: unknown): value is LevelRecord {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.stars === 1 || candidate.stars === 2 || candidate.stars === 3) &&
    typeof candidate.moves === "number" &&
    typeof candidate.seconds === "number"
  );
}

/** Runtime check for data read back from localStorage (it could be anything). */
export function isSavedProgress(value: unknown): value is SavedProgress {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  const levels = candidate.levels;
  return (
    candidate.version === 1 &&
    typeof levels === "object" &&
    levels !== null &&
    Object.values(levels).every(isLevelRecord)
  );
}

/** More stars wins; then fewer moves; then less time. */
export function isBetterResult(candidate: LevelRecord, current: LevelRecord): boolean {
  if (candidate.stars !== current.stars) return candidate.stars > current.stars;
  if (candidate.moves !== current.moves) return candidate.moves < current.moves;
  return candidate.seconds < current.seconds;
}

/**
 * Returns progress with `result` recorded if it beats the saved one.
 * Returns the SAME object when nothing changes, so React skips a re-render.
 */
export function recordResult(
  progress: SavedProgress,
  levelId: number,
  result: LevelRecord,
): SavedProgress {
  const key = String(levelId);
  const existing = progress.levels[key];
  if (existing && !isBetterResult(result, existing)) return progress;

  return { ...progress, levels: { ...progress.levels, [key]: result } };
}