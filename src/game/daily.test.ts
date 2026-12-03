import { describe, expect, it } from "vitest";
import { dailyDifficulty, formatDateKey, getDailyPuzzle, getDateKey } from "./daily";

describe("getDateKey and formatDateKey", () => {
  it("turns a date into a number, using month 1-12", () => {
    expect(getDateKey(new Date(2026, 11, 1))).toBe(20261201);
    expect(getDateKey(new Date(2027, 0, 9))).toBe(20270109);
  });

  it("formats a key as yyyy-mm-dd", () => {
    expect(formatDateKey(20261201)).toBe("2026-12-01");
    expect(formatDateKey(20270109)).toBe("2027-01-09");
  });
});

describe("dailyDifficulty", () => {
  it("gets harder through the week", () => {
    // 2026-11-30 is a Monday.
    expect(dailyDifficulty(20261130)).toBe("easy"); // Mon
    expect(dailyDifficulty(20261201)).toBe("easy"); // Tue
    expect(dailyDifficulty(20261202)).toBe("medium"); // Wed
    expect(dailyDifficulty(20261203)).toBe("medium"); // Thu
    expect(dailyDifficulty(20261204)).toBe("hard"); // Fri
    expect(dailyDifficulty(20261205)).toBe("hard"); // Sat
    expect(dailyDifficulty(20261206)).toBe("hard"); // Sun
  });
});

describe("getDailyPuzzle", () => {
  it("is the same puzzle for the same day (and built only once)", () => {
    expect(getDailyPuzzle(20261201)).toBe(getDailyPuzzle(20261201));
  });

  it("uses the date as the level id and puts it in the title", () => {
    const { level } = getDailyPuzzle(20261201);
    expect(level.id).toBe(20261201);
    expect(level.title).toContain("2026-12-01");
  });

  it("is a different puzzle on a different day", () => {
    expect(getDailyPuzzle(20261204).level.bookings).not.toEqual(getDailyPuzzle(20261205).level.bookings);
  });

  it("is rated at the difficulty of that weekday", () => {
    expect(getDailyPuzzle(20261205).rating).toBe("hard");
    expect(getDailyPuzzle(20261202).rating).toBe("medium");
  });
});