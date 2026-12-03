import { describe, expect, it } from "vitest";
import { slotLabel } from "./time";

describe("slotLabel", () => {
  it("starts the day at 09:00", () => {
    expect(slotLabel(0)).toBe("09:00");
  });

  it("adds one hour per slot", () => {
    expect(slotLabel(3)).toBe("12:00");
    expect(slotLabel(9)).toBe("18:00");
  });
});