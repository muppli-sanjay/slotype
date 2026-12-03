import { describe, expect, it } from "vitest";
import { testLevel } from "./fixtures";
import { emptyProgress, type LevelRecord, type SavedProgress } from "./saveData";
import { isLevelUnlocked, totalStars } from "./unlock";

const three = [1, 2, 3].map((id) => ({ ...testLevel, id }));
const record: LevelRecord = { stars: 3, moves: 4, seconds: 20 };
const firstDone: SavedProgress = { version: 1, levels: { "1": record } };

describe("isLevelUnlocked", () => {
  it("always unlocks the first level", () => {
    expect(isLevelUnlocked(three, emptyProgress, 0)).toBe(true);
  });

  it("locks level 2 until level 1 has a result", () => {
    expect(isLevelUnlocked(three, emptyProgress, 1)).toBe(false);
    expect(isLevelUnlocked(three, firstDone, 1)).toBe(true);
  });

  it("keeps level 3 locked until level 2 has a result", () => {
    expect(isLevelUnlocked(three, firstDone, 2)).toBe(false);
  });

  it("returns false for indexes outside the list", () => {
    expect(isLevelUnlocked(three, firstDone, -1)).toBe(false);
    expect(isLevelUnlocked(three, firstDone, 3)).toBe(false);
  });
});

describe("totalStars", () => {
  it("is zero with no progress", () => {
    expect(totalStars(three, emptyProgress)).toBe(0);
  });

  it("only counts levels that exist in the list", () => {
    const progress: SavedProgress = { version: 1, levels: { "1": record, "99": record } };
    expect(totalStars(three, progress)).toBe(3);
  });
});