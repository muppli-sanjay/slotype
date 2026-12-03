import { describe, expect, it } from "vitest";
import { difficultyLabel, fillRatio, rateDifficulty, usableCells } from "./difficulty";
import type { SolveResult } from "./solver";
import type { Level } from "./types";

const base: Level = {
  id: 1,
  slotCount: 4,
  rooms: [
    { id: "a", name: "A", capacity: 10, blocked: [{ start: 0, end: 1 }] },
    { id: "b", name: "B", capacity: 10, blocked: [] },
  ],
  bookings: [
    { id: "x", title: "x", duration: 3, seats: 5 },
    { id: "y", title: "y", duration: 2, seats: 5 },
    { id: "z", title: "z", duration: 1, seats: 5, optional: true },
  ],
};

const solved = (count: number): SolveResult => ({ count, complete: true, firstSolution: [], nodes: 1 });

describe("usableCells and fillRatio", () => {
  it("does not count blocked cells", () => {
    expect(usableCells(base)).toBe(7); // 2 rooms x 4 slots, minus 1 blocked
  });

  it("measures required cards against usable cells (optional cards are ignored)", () => {
    expect(fillRatio(base)).toBeCloseTo(5 / 7);
  });

  it("is 0 when there are no usable cells", () => {
    expect(fillRatio({ ...base, rooms: [] })).toBe(0);
  });
});

describe("rateDifficulty", () => {
  it("returns null when the level has no solution", () => {
    expect(rateDifficulty(base, solved(0))).toBeNull();
  });

  it("rates a loose level with many solutions as easy", () => {
    expect(rateDifficulty({ ...base, bookings: base.bookings.slice(0, 1) }, solved(500))).toBe("easy");
  });

  it("rates a tight level with a unique solution as hard", () => {
    const tight: Level = {
      ...base,
      moveLimit: 4,
      bookings: [
        { id: "x", title: "x", duration: 3, seats: 5 },
        { id: "y", title: "y", duration: 3, seats: 5, priority: true },
        { id: "w", title: "w", duration: 1, seats: 5 },
      ],
    };
    // 1 solution (4) + fill 7/7 (2) + move limit slack 1 (1) + priority (1) = 8
    expect(rateDifficulty(tight, solved(1))).toBe("hard");
  });

  it("fewer solutions never rate easier", () => {
    const order = { easy: 0, medium: 1, hard: 2 } as const;
    const tight: Level = {
      ...base,
      bookings: [...base.bookings, { id: "p", title: "p", duration: 1, seats: 5, priority: true }],
    };
    let previous = -1;
    for (const count of [500, 50, 10, 3, 1]) {
      const rating = rateDifficulty(tight, solved(count));
      expect(rating).not.toBeNull();
      if (rating === null) continue;
      expect(order[rating]).toBeGreaterThanOrEqual(previous);
      previous = order[rating];
    }
  });
});

describe("difficultyLabel", () => {
  it("capitalises the rating", () => {
    expect(difficultyLabel("easy")).toBe("Easy");
    expect(difficultyLabel("hard")).toBe("Hard");
    expect(difficultyLabel(null)).toBe("Unsolvable");
  });
});