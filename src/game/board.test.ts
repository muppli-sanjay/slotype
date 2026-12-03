import { describe, expect, it } from "vitest";
import { placeBooking, removeBooking } from "./board";
import type { Placement } from "./types";

describe("placeBooking", () => {
  it("adds a new placement", () => {
    expect(placeBooking([], "b1", "A", 2)).toEqual([{ bookingId: "b1", roomId: "A", start: 2 }]);
  });

  it("replaces the old placement when a booking is moved", () => {
    const before: Placement[] = [{ bookingId: "b1", roomId: "A", start: 0 }];
    expect(placeBooking(before, "b1", "B", 3)).toEqual([{ bookingId: "b1", roomId: "B", start: 3 }]);
  });

  it("does not mutate the original array", () => {
    const before: Placement[] = [{ bookingId: "b1", roomId: "A", start: 0 }];
    placeBooking(before, "b2", "A", 2);
    expect(before).toHaveLength(1);
  });
});

describe("removeBooking", () => {
  it("removes only the given booking", () => {
    const before: Placement[] = [
      { bookingId: "b1", roomId: "A", start: 0 },
      { bookingId: "b2", roomId: "A", start: 2 },
    ];
    expect(removeBooking(before, "b1")).toEqual([{ bookingId: "b2", roomId: "A", start: 2 }]);
    expect(before).toHaveLength(2);
  });

  it("does nothing for a booking that isn't placed", () => {
    expect(removeBooking([], "b9")).toEqual([]);
  });
});