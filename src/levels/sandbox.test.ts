import { describe, expect, it } from "vitest";
import { canPlace, isLevelComplete, placeBooking, type Placement } from "../game";
import { sandboxLevel } from "./sandbox";

const solution: Placement[] = [
  { bookingId: "s1", roomId: "hall", start: 0 },
  { bookingId: "s3", roomId: "hall", start: 2 },
  { bookingId: "s4", roomId: "lab", start: 0 },
  { bookingId: "s2", roomId: "lab", start: 3 },
  { bookingId: "s5", roomId: "hall", start: 3 },
];

describe("sandbox level", () => {
  it("can be solved by placing every card validly, one at a time", () => {
    let placements: Placement[] = [];

    for (const step of solution) {
      const booking = sandboxLevel.bookings.find((b) => b.id === step.bookingId);
      if (!booking) throw new Error(`Missing booking ${step.bookingId}`);

      expect(canPlace(sandboxLevel, placements, booking, step.roomId, step.start)).toEqual({
        valid: true,
      });
      placements = placeBooking(placements, step.bookingId, step.roomId, step.start);
    }

    expect(isLevelComplete(sandboxLevel, placements)).toBe(true);
  });
});