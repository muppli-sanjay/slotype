import { describe, expect, it } from "vitest";
import { testLevel } from "./fixtures";
import { canPlace } from "./placement";
import type { Booking, Placement } from "./types";

// Helper: find a booking by id (throws if the fixture is wrong).
function booking(id: string): Booking {
  const found = testLevel.bookings.find((b) => b.id === id);
  if (!found) throw new Error(`Missing fixture booking ${id}`);
  return found;
}

describe("canPlace", () => {
  it("accepts a valid placement in an empty grid", () => {
    expect(canPlace(testLevel, [], booking("b1"), "A", 0)).toEqual({ valid: true });
  });

  it("rejects an unknown room", () => {
    expect(canPlace(testLevel, [], booking("b1"), "Z", 0)).toEqual({
      valid: false,
      reason: "unknown-room",
    });
  });

  it("rejects placements that run past the end", () => {
    expect(canPlace(testLevel, [], booking("b1"), "B", 7)).toEqual({
      valid: false,
      reason: "out-of-bounds",
    });
  });

  it("rejects negative starts", () => {
    expect(canPlace(testLevel, [], booking("b2"), "B", -1)).toEqual({
      valid: false,
      reason: "out-of-bounds",
    });
  });

  it("rejects bookings that exceed room capacity", () => {
    expect(canPlace(testLevel, [], booking("b1"), "B", 0)).toEqual({
      valid: false,
      reason: "over-capacity",
    });
  });

  it("rejects bookings that touch a blocked slot", () => {
    // b2 at start 5 occupies 5-7, overlapping the blocked 6-7.
    expect(canPlace(testLevel, [], booking("b2"), "A", 5)).toEqual({
      valid: false,
      reason: "blocked",
    });
  });

  it("rejects overlap with another booking in the same room", () => {
    const placements: Placement[] = [{ bookingId: "b1", roomId: "A", start: 0 }];
    expect(canPlace(testLevel, placements, booking("b2"), "A", 1)).toEqual({
      valid: false,
      reason: "overlap",
    });
  });

  it("allows a booking to start exactly when another ends", () => {
    const placements: Placement[] = [{ bookingId: "b1", roomId: "A", start: 0 }];
    expect(canPlace(testLevel, placements, booking("b2"), "A", 2)).toEqual({
      valid: true,
    });
  });

  it("ignores bookings in other rooms", () => {
    const placements: Placement[] = [{ bookingId: "b2", roomId: "B", start: 0 }];
    expect(canPlace(testLevel, placements, booking("b1"), "A", 0)).toEqual({
      valid: true,
    });
  });

  it("ignores the booking's own current placement (moving a card)", () => {
    const placements: Placement[] = [{ bookingId: "b1", roomId: "A", start: 0 }];
    expect(canPlace(testLevel, placements, booking("b1"), "A", 1)).toEqual({
      valid: true,
    });
  });

  it("enforces the priority cutoff", () => {
    // b3 is 2 slots long; starting at 3 ends at 5 > cutoff 4.
    expect(canPlace(testLevel, [], booking("b3"), "A", 3)).toEqual({
      valid: false,
      reason: "priority-cutoff",
    });
    expect(canPlace(testLevel, [], booking("b3"), "A", 2)).toEqual({ valid: true });
  });
});