import { describe, expect, it } from "vitest";
import { placeBooking } from "./board";
import { generateLevel } from "./generator";
import { canPlace } from "./placement";
import { solveLevel } from "./solver";
import type { Level, Placement } from "./types";

const room = { id: "a", name: "A", capacity: 10, blocked: [] };

function level(slotCount: number, bookings: Level["bookings"]): Level {
  return { id: 1, slotCount, rooms: [room], bookings };
}

/** Plays a solution card by card with the real placement rules. */
function isValidSolution(target: Level, solution: readonly Placement[]): boolean {
  let placements: Placement[] = [];
  for (const step of solution) {
    const booking = target.bookings.find((b) => b.id === step.bookingId);
    if (!booking || !canPlace(target, placements, booking, step.roomId, step.start).valid) return false;
    placements = placeBooking(placements, step.bookingId, step.roomId, step.start);
  }
  return true;
}

describe("solveLevel", () => {
  it("counts the ways to fill a room exactly", () => {
    const result = solveLevel(
      level(3, [
        { id: "x", title: "x", duration: 2, seats: 5 },
        { id: "y", title: "y", duration: 1, seats: 6 },
      ]),
    );
    // x then y, or y then x
    expect(result.count).toBe(2);
    expect(result.complete).toBe(true);
  });

  it("returns no solution when the cards cannot all fit", () => {
    const result = solveLevel(
      level(2, [
        { id: "x", title: "x", duration: 2, seats: 5 },
        { id: "y", title: "y", duration: 1, seats: 5 },
      ]),
    );
    expect(result).toMatchObject({ count: 0, complete: true, firstSolution: null });
  });

  it("returns no solution when a card has no allowed spot (too many seats)", () => {
    const result = solveLevel(level(3, [{ id: "x", title: "x", duration: 1, seats: 99 }]));
    expect(result.count).toBe(0);
  });

  it("counts interchangeable cards once", () => {
    // Two identical 1-slot cards in 3 slots: choose 2 of 3 slots = 3 layouts (not 6).
    const result = solveLevel(
      level(3, [
        { id: "x", title: "x", duration: 1, seats: 5 },
        { id: "y", title: "y", duration: 1, seats: 5 },
      ]),
    );
    expect(result.count).toBe(3);
  });

  it("treats an empty level as solved in exactly one way", () => {
    expect(solveLevel(level(3, []))).toMatchObject({ count: 1, firstSolution: [] });
  });

  it("ignores optional cards", () => {
    const result = solveLevel(
      level(1, [
        { id: "x", title: "x", duration: 1, seats: 5 },
        { id: "y", title: "y", duration: 1, seats: 5, optional: true },
      ]),
    );
    expect(result.count).toBe(1);
  });

  it("respects blocked slots and the priority cutoff", () => {
    const tricky: Level = {
      id: 1,
      slotCount: 4,
      priorityCutoff: 2,
      rooms: [{ ...room, blocked: [{ start: 0, end: 1 }] }],
      bookings: [{ id: "p", title: "p", duration: 1, seats: 5, priority: true }],
    };
    // Slot 0 is blocked, slots 2-3 are past the cutoff: only slot 1 works.
    const result = solveLevel(tricky);
    expect(result.count).toBe(1);
    expect(result.firstSolution).toEqual([{ bookingId: "p", roomId: "a", start: 1 }]);
  });

  it("stops at maxSolutions and says the count is incomplete", () => {
    const result = solveLevel(
      level(6, [
        { id: "x", title: "x", duration: 1, seats: 5 },
        { id: "y", title: "y", duration: 1, seats: 6 },
      ]),
      { maxSolutions: 4 },
    );
    expect(result.count).toBe(4);
    expect(result.complete).toBe(false);
  });

  it("stops at maxNodes and says the count is incomplete", () => {
    const big = generateLevel({ seed: 3, rooms: 3, slotCount: 8, cards: 8, fillRatio: 0.5 }).level;
    expect(solveLevel(big, { maxNodes: 10 }).complete).toBe(false);
  });

  it("refuses levels that are too tall for its bit masks", () => {
    expect(() => solveLevel(level(31, []))).toThrow();
  });

  it("finds an arrangement that passes the real placement rules", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const { level: generated } = generateLevel({
        seed,
        rooms: 3,
        slotCount: 8,
        cards: 7,
        fillRatio: 0.9,
        blockedCells: 3,
        priorityCards: 2,
      });
      const result = solveLevel(generated);
      expect(result.firstSolution).not.toBeNull();
      expect(isValidSolution(generated, result.firstSolution ?? [])).toBe(true);
    }
  });
});

describe("solveLevel against brute force", () => {
  /** Tries EVERY assignment with canPlace and counts distinct layouts (interchangeable cards merged). */
  function bruteForceCount(target: Level): number {
    const required = target.bookings.filter((b) => !b.optional);
    const layouts = new Set<string>();

    function go(k: number, placements: Placement[]): void {
      const booking = required[k];
      if (!booking) {
        const groups = new Map<string, string[]>();
        for (const p of placements) {
          const b = required.find((x) => x.id === p.bookingId);
          if (!b) continue;
          const key = `${b.duration}|${b.seats}|${b.priority ? 1 : 0}`;
          groups.set(key, [...(groups.get(key) ?? []), `${p.roomId}@${p.start}`]);
        }
        layouts.add(
          [...groups.entries()]
            .sort()
            .map(([key, spots]) => `${key}:${spots.sort().join(",")}`)
            .join(";"),
        );
        return;
      }
      for (const r of target.rooms) {
        for (let start = 0; start < target.slotCount; start++) {
          if (canPlace(target, placements, booking, r.id, start).valid) {
            go(k + 1, placeBooking(placements, booking.id, r.id, start));
          }
        }
      }
    }

    go(0, []);
    return layouts.size;
  }

  it("agrees on the number of solutions for small generated levels", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const { level: generated } = generateLevel({
        seed,
        rooms: 2,
        slotCount: 5,
        cards: 4,
        fillRatio: 0.6 + (seed % 4) * 0.1,
        blockedCells: seed % 3,
        priorityCards: seed % 2,
      });
      expect(solveLevel(generated, { maxSolutions: 1_000_000 }).count).toBe(bruteForceCount(generated));
    }
  });
});