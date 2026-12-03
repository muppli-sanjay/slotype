import { describe, expect, it } from "vitest";
import { buildShareText } from "./share";
import type { Level, Placement } from "./types";

const level: Level = {
  id: 20261201,
  slotCount: 3,
  rooms: [
    { id: "a", name: "A", capacity: 10, blocked: [{ start: 2, end: 3 }] },
    { id: "b", name: "B", capacity: 10, blocked: [] },
  ],
  bookings: [
    { id: "x", title: "x", duration: 2, seats: 5 },
    { id: "y", title: "y", duration: 1, seats: 5 },
  ],
};

const placements: Placement[] = [
  { bookingId: "x", roomId: "a", start: 0 },
  { bookingId: "y", roomId: "b", start: 1 },
];

describe("buildShareText", () => {
  const text = buildShareText({ level, placements, dateKey: 20261201, stars: 2, moves: 5, seconds: 72 });
  const lines = text.split("\n");

  it("starts with the date and the score line", () => {
    expect(lines[0]).toBe("Slotype 2026-12-01");
    expect(lines[1]).toBe("★★☆ · 5 moves · 1:12");
  });

  it("draws one row per slot and one column per room", () => {
    expect(lines.slice(3)).toEqual(["🟦⬜", "🟦🟩", "⬛⬜"]);
  });

  it("does not reveal any card titles", () => {
    expect(text).not.toContain("Principal");
  });
});