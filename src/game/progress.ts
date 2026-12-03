import type { Booking, Level, Placement } from "./types";

/** Bookings the player must place to finish the level. */
export function requiredBookings(level: Level): Booking[] {
  return level.bookings.filter((b) => !b.optional);
}

/** Complete when every required booking is in the grid. */
export function isLevelComplete(level: Level, placements: readonly Placement[]): boolean {
  const placedIds = new Set(placements.map((p) => p.bookingId));
  return requiredBookings(level).every((b) => placedIds.has(b.id));
}

/** True once the player has used more moves than the level allows. */
export function isOverMoveLimit(level: Level, moves: number): boolean {
  return level.moveLimit !== undefined && moves > level.moveLimit;
}

// Tunable scoring constants.
const SECONDS_PER_CARD = 15;
const THREE_STAR_EXTRA_MOVES = 2;

/**
 * 3 stars: near-perfect moves and fast. 2 stars: decent. 1 star: finished.
 * "Perfect" means one move per required card.
 */
export function calculateStars(
  level: Level,
  moves: number,
  seconds: number,
): 1 | 2 | 3 {
  const par = requiredBookings(level).length;
  const parSeconds = par * SECONDS_PER_CARD;

  if (moves <= par + THREE_STAR_EXTRA_MOVES && seconds <= parSeconds) return 3;
  if (moves <= par * 2 && seconds <= parSeconds * 2) return 2;
  return 1;
}

export type LevelStatus = "playing" | "complete" | "failed";

/** True once every allowed move has been used (never true without a limit). */
export function isMoveLimitReached(level: Level, moves: number): boolean {
  return level.moveLimit !== undefined && moves >= level.moveLimit;
}

/** Complete wins over failed: finishing on the very last move still counts. */
export function getLevelStatus(
  level: Level,
  placements: readonly Placement[],
  moves: number,
): LevelStatus {
  if (isLevelComplete(level, placements)) return "complete";
  if (isMoveLimitReached(level, moves)) return "failed";
  return "playing";
}