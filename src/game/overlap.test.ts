import { describe, expect, it } from "vitest";
import { hasOverlap, slotsOverlap } from "./overlap";

describe("slotsOverlap", () => {
  it("detects partial overlap", () => {
    expect(slotsOverlap({ start: 0, end: 3 }, { start: 2, end: 5 })).toBe(true);
  });

  it("detects containment", () => {
    expect(slotsOverlap({ start: 0, end: 6 }, { start: 2, end: 3 })).toBe(true);
  });

  it("allows slots that only touch at the edge", () => {
    expect(slotsOverlap({ start: 0, end: 2 }, { start: 2, end: 4 })).toBe(false);
  });

  it("allows disjoint slots", () => {
    expect(slotsOverlap({ start: 0, end: 1 }, { start: 5, end: 6 })).toBe(false);
  });
});

describe("hasOverlap", () => {
  it("is true if any existing slot conflicts", () => {
    const existing = [
      { start: 0, end: 1 },
      { start: 4, end: 6 },
    ];
    expect(hasOverlap({ start: 5, end: 7 }, existing)).toBe(true);
  });

  it("is false for an empty list", () => {
    expect(hasOverlap({ start: 0, end: 2 }, [])).toBe(false);
  });
});