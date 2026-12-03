import { describe, expect, it } from "vitest";
import { placeBooking } from "./board";
import { generateLevel, type GeneratorOptions } from "./generator";
import { canPlace } from "./placement";
import { solveLevel } from "./solver";
import type { Placement } from "./types";

const variants: GeneratorOptions[] = [
  { seed: 1, rooms: 1, slotCount: 4, cards: 3, fillRatio: 0.5 },
  { seed: 2, rooms: 2, slotCount: 6, cards: 5, fillRatio: 0.7, blockedCells: 1 },
  { seed: 3, rooms: 3, slotCount: 8, cards: 7, fillRatio: 1, blockedCells: 4, priorityCards: 2, moveSlack: 2 },
  { seed: 4, rooms: 4, slotCount: 10, cards: 11, fillRatio: 0.95, blockedCells: 5, priorityCards: 3 },
];

describe("generateLevel", () => {
  it("is solvable by construction: its own solution passes every rule, move by move", () => {
    for (const base of variants) {
      for (let seed = 1; seed <= 40; seed++) {
        const { level, solution } = generateLevel({ ...base, seed });
        expect(solution).toHaveLength(level.bookings.length);

        let placements: Placement[] = [];
        for (const step of solution) {
          const booking = level.bookings.find((b) => b.id === step.bookingId);
          expect(booking).toBeDefined();
          if (!booking) continue;
          expect(canPlace(level, placements, booking, step.roomId, step.start)).toEqual({ valid: true });
          placements = placeBooking(placements, step.bookingId, step.roomId, step.start);
        }
      }
    }
  });

  it("is confirmed solvable by the solver", () => {
    for (const base of variants) {
      for (let seed = 1; seed <= 15; seed++) {
        const { level } = generateLevel({ ...base, seed });
        expect(solveLevel(level).count).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("gives the exact same level for the same seed and options", () => {
    const options = variants[2];
    if (!options) throw new Error("missing variant");
    expect(generateLevel(options)).toEqual(generateLevel(options));
  });

  it("gives different levels for different seeds", () => {
    const base = variants[2];
    if (!base) throw new Error("missing variant");
    const a = generateLevel({ ...base, seed: 10 });
    const b = generateLevel({ ...base, seed: 11 });
    expect(a.level).not.toEqual(b.level);
  });

  it("follows the options for rooms, slots, maintenance and the move limit", () => {
    const options = variants[2];
    if (!options) throw new Error("missing variant");
    const { level } = generateLevel(options);
    expect(level.rooms).toHaveLength(3);
    expect(level.slotCount).toBe(8);
    expect(level.rooms.flatMap((r) => r.blocked)).toHaveLength(4);
    expect(level.moveLimit).toBe(level.bookings.length + 2);
  });

  it("leaves the move limit out unless moveSlack is given", () => {
    const options = variants[0];
    if (!options) throw new Error("missing variant");
    expect(generateLevel(options).level.moveLimit).toBeUndefined();
  });

  it("only makes cards priority if they already finish before the cutoff in the solution", () => {
    const options = variants[3];
    if (!options) throw new Error("missing variant");
    for (let seed = 1; seed <= 30; seed++) {
      const { level, solution } = generateLevel({ ...options, seed });
      const priority = level.bookings.filter((b) => b.priority);
      if (priority.length > 0) expect(level.priorityCutoff).toBeDefined();
      for (const booking of priority) {
        const step = solution.find((s) => s.bookingId === booking.id);
        expect((step?.start ?? 99) + booking.duration).toBeLessThanOrEqual(level.priorityCutoff ?? 0);
      }
    }
  });

  it("never needs more seats than some room offers", () => {
    const options = variants[3];
    if (!options) throw new Error("missing variant");
    const { level } = generateLevel(options);
    const biggest = Math.max(...level.rooms.map((r) => r.capacity));
    for (const booking of level.bookings) expect(booking.seats).toBeLessThanOrEqual(biggest);
  });

  it("gives every card a unique id and a title", () => {
    const options = variants[3];
    if (!options) throw new Error("missing variant");
    const { level } = generateLevel(options);
    expect(new Set(level.bookings.map((b) => b.id)).size).toBe(level.bookings.length);
    expect(level.bookings.every((b) => b.title.length > 0)).toBe(true);
  });

  it("mentions maintenance and the priority cutoff in the tip", () => {
    const options = variants[2];
    if (!options) throw new Error("missing variant");
    for (let seed = 1; seed <= 20; seed++) {
      const { level } = generateLevel({ ...options, seed });
      expect(level.tip).toContain("maintenance");
      if (level.priorityCutoff !== undefined) expect(level.tip).toContain("Priority");
    }
  });

  it("clamps silly options instead of crashing", () => {
    const { level } = generateLevel({ seed: 1, rooms: 99, slotCount: 999, cards: 500, fillRatio: 5 });
    expect(level.rooms).toHaveLength(4);
    expect(level.slotCount).toBe(24);
    expect(level.bookings.length).toBeGreaterThan(0);
  });
});