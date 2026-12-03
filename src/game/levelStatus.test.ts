import { describe, expect, it } from "vitest";
import { testLevel } from "./fixtures";
import { getLevelStatus, isMoveLimitReached } from "./progress";
import type { Placement } from "./types";

const all: Placement[] = [
  { bookingId: "b1", roomId: "A", start: 0 },
  { bookingId: "b2", roomId: "B", start: 0 },
  { bookingId: "b3", roomId: "A", start: 2 },
];
const partial: Placement[] = [{ bookingId: "b1", roomId: "A", start: 0 }];

describe("isMoveLimitReached", () => {
  it("is never reached without a limit", () => {
    expect(isMoveLimitReached(testLevel, 999)).toBe(false);
  });

  it("is reached when moves equal the limit", () => {
    const limited = { ...testLevel, moveLimit: 3 };
    expect(isMoveLimitReached(limited, 2)).toBe(false);
    expect(isMoveLimitReached(limited, 3)).toBe(true);
  });
});

describe("getLevelStatus", () => {
  it("is playing at the start", () => {
    expect(getLevelStatus(testLevel, [], 0)).toBe("playing");
  });

  it("is complete when all required cards are placed", () => {
    expect(getLevelStatus(testLevel, all, 3)).toBe("complete");
  });

  it("is failed when the limit is reached but the level isn't complete", () => {
    expect(getLevelStatus({ ...testLevel, moveLimit: 2 }, partial, 2)).toBe("failed");
  });

  it("is still playing below the limit", () => {
    expect(getLevelStatus({ ...testLevel, moveLimit: 2 }, partial, 1)).toBe("playing");
  });

  it("complete beats failed on the last move", () => {
    expect(getLevelStatus({ ...testLevel, moveLimit: 3 }, all, 3)).toBe("complete");
  });
});