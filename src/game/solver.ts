import { canPlace } from "./placement";
import { requiredBookings } from "./progress";
import type { Booking, Level, Placement } from "./types";

/** Each room's usage is tracked as a bit mask (one bit per slot), so a level can have at most 30 slots. */
export const MAX_SOLVER_SLOTS = 30;

export type SolveOptions = {
  /** Stop counting after this many solutions (default 1000). */
  maxSolutions?: number;
  /** Stop after this many search steps (default 500,000). A safety net so the UI never freezes. */
  maxNodes?: number;
};

export type SolveResult = {
  /** Distinct solutions found. Cards with the same length, seats and priority are interchangeable and counted once. */
  count: number;
  /** False if a limit stopped the search early, so `count` means "at least this many". */
  complete: boolean;
  /** One valid arrangement of every required card, or null if the level has no solution. */
  firstSolution: Placement[] | null;
  /** How many search steps were used. */
  nodes: number;
};

type Candidate = { roomIndex: number; roomId: string; start: number; mask: number };
type Item = { booking: Booking; candidates: Candidate[]; sameAsPrevious: boolean };

/** Two cards with the same signature are interchangeable. */
function signature(booking: Booking): string {
  return `${booking.duration}|${booking.seats}|${booking.priority ? 1 : 0}`;
}

/**
 * For each required card, list every (room, start) that passes the STATIC rules:
 * inside the grid, enough seats, not on a blocked slot, priority cutoff.
 * We ask the real `canPlace` with an empty grid, so the solver can never disagree
 * with the game about the rules. The only rule left for the search is overlap.
 */
function buildItems(level: Level): Item[] {
  const items = requiredBookings(level).map((booking) => {
    const candidates: Candidate[] = [];
    level.rooms.forEach((room, roomIndex) => {
      for (let start = 0; start + booking.duration <= level.slotCount; start++) {
        if (canPlace(level, [], booking, room.id, start).valid) {
          candidates.push({
            roomIndex,
            roomId: room.id,
            start,
            mask: ((1 << booking.duration) - 1) << start,
          });
        }
      }
    });
    return { booking, candidates };
  });

  // Most constrained cards first: dead ends are found sooner, so the search is much faster.
  items.sort(
    (a, b) =>
      a.candidates.length - b.candidates.length ||
      signature(a.booking).localeCompare(signature(b.booking)) ||
      a.booking.id.localeCompare(b.booking.id),
  );

  return items.map((item, index) => {
    const previous = items[index - 1];
    return {
      ...item,
      sameAsPrevious: previous !== undefined && signature(previous.booking) === signature(item.booking),
    };
  });
}

/**
 * Backtracking solver: place the cards one at a time, trying every allowed spot,
 * and undo (backtrack) whenever a card has nowhere left to go.
 * It counts solutions up to a limit, which is what we use to rate difficulty.
 * It ignores `moveLimit`: any solution needs one move per required card.
 */
export function solveLevel(level: Level, options: SolveOptions = {}): SolveResult {
  if (level.slotCount > MAX_SOLVER_SLOTS) {
    throw new Error(`solveLevel supports at most ${MAX_SOLVER_SLOTS} slots`);
  }
  const maxSolutions = options.maxSolutions ?? 1000;
  const maxNodes = options.maxNodes ?? 500_000;

  const items = buildItems(level);
  if (items.some((item) => item.candidates.length === 0)) {
    return { count: 0, complete: true, firstSolution: null, nodes: 0 };
  }

  const occupied: number[] = level.rooms.map(() => 0); // bit mask of used slots per room
  const chosen: number[] = []; // chosen[k] = index into items[k].candidates
  let count = 0;
  let nodes = 0;
  let truncated = false;
  let firstSolution: Placement[] | null = null;

  function snapshot(): Placement[] {
    const placements: Placement[] = [];
    items.forEach((item, k) => {
      const candidate = item.candidates[chosen[k] ?? 0];
      if (candidate) {
        placements.push({ bookingId: item.booking.id, roomId: candidate.roomId, start: candidate.start });
      }
    });
    return placements;
  }

  function search(k: number): void {
    if (k === items.length) {
      count++;
      firstSolution ??= snapshot();
      if (count >= maxSolutions) truncated = true;
      return;
    }
    nodes++;
    if (nodes > maxNodes) {
      truncated = true;
      return;
    }

    const item = items[k];
    if (!item) return;
    // Interchangeable cards: force their spots into increasing order so each layout is found once.
    const first = item.sameAsPrevious ? (chosen[k - 1] ?? -1) + 1 : 0;

    for (let i = first; i < item.candidates.length; i++) {
      const candidate = item.candidates[i];
      if (!candidate) continue;
      const used = occupied[candidate.roomIndex] ?? 0;
      if ((used & candidate.mask) !== 0) continue; // overlaps a card already placed

      occupied[candidate.roomIndex] = used | candidate.mask;
      chosen[k] = i;
      search(k + 1);
      occupied[candidate.roomIndex] = used; // backtrack: take the card back off
      if (truncated) return;
    }
  }

  search(0);
  return { count, complete: !truncated, firstSolution, nodes };
}