import { describe, expect, it } from "vitest";
import { previewDrop } from "./drop";
import { testLevel } from "./fixtures";

describe("previewDrop", () => {
  it("returns a valid preview with the booking's duration", () => {
    expect(previewDrop(testLevel, [], "b1", "A", 0)).toEqual({
      roomId: "A",
      start: 0,
      duration: 2,
      result: { valid: true },
    });
  });

  it("returns the reason when the drop is invalid", () => {
    expect(previewDrop(testLevel, [], "b1", "B", 0)?.result).toEqual({
      valid: false,
      reason: "over-capacity",
    });
  });

  it("returns null for an unknown booking", () => {
    expect(previewDrop(testLevel, [], "nope", "A", 0)).toBeNull();
  });

  it("ignores the booking's own current placement", () => {
    const placements = [{ bookingId: "b1", roomId: "A", start: 0 }];
    expect(previewDrop(testLevel, placements, "b1", "A", 1)?.result).toEqual({ valid: true });
  });
});