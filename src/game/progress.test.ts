import { describe, expect, it } from "vitest";
import { testLevel } from "./fixtures";
import { calculateStars, isLevelComplete, isOverMoveLimit } from "./progress";
import type { Placement } from "./types";

describe("isLevelComplete", () => {
  it("is false when required cards are missing", () => {
    const placements: Placement[] = [{ bookingId: "b1", roomId: "A", start: 0 }];
    expect(isLevelComplete(testLevel, placements)).toBe(false);
  });

  it("is true when all required cards are placed (optional ignored)", () => {
    const placements: Placement[] = [
      { bookingId: "b1", roomId: "A", start: 0 },
      { bookingId: "b2", roomId: "B", start: 0 },
      { bookingId: "b3", roomId: "A", start: 2 },
    ];
    expect(isLevelComplete(testLevel, placements)).toBe(true);
  });
});

describe("isOverMoveLimit", () => {
  it("is never over when the level has no limit", () => {
    expect(isOverMoveLimit(testLevel, 999)).toBe(false);
  });

  it("is over only after exceeding the limit", () => {
    const limited = { ...testLevel, moveLimit: 5 };
    expect(isOverMoveLimit(limited, 5)).toBe(false);
    expect(isOverMoveLimit(limited, 6)).toBe(true);
  });
});

describe("calculateStars", () => {
  // The fixture has 3 required cards: par moves = 3, par time = 45 s.
  it("gives 3 stars for near-perfect, fast play", () => {
    expect(calculateStars(testLevel, 3, 30)).toBe(3);
    expect(calculateStars(testLevel, 5, 45)).toBe(3);
  });

  it("gives 2 stars for decent play", () => {
    expect(calculateStars(testLevel, 6, 60)).toBe(2);
    expect(calculateStars(testLevel, 3, 90)).toBe(2);
  });

  it("gives 1 star otherwise", () => {
    expect(calculateStars(testLevel, 20, 500)).toBe(1);
    expect(calculateStars(testLevel, 3, 100)).toBe(1);
  });
});