import { describe, expect, it } from "vitest";
import {
  emptyProgress,
  isBetterResult,
  isSavedProgress,
  recordResult,
  type LevelRecord,
  type SavedProgress,
} from "./saveData";

const rec = (stars: 1 | 2 | 3, moves: number, seconds: number): LevelRecord => ({
  stars,
  moves,
  seconds,
});

describe("isSavedProgress", () => {
  it("accepts empty and valid data", () => {
    expect(isSavedProgress(emptyProgress)).toBe(true);
    expect(isSavedProgress({ version: 1, levels: { "1": rec(3, 4, 20) } })).toBe(true);
  });

  it("rejects the wrong version, shape or record contents", () => {
    expect(isSavedProgress(null)).toBe(false);
    expect(isSavedProgress({ version: 2, levels: {} })).toBe(false);
    expect(isSavedProgress({ version: 1 })).toBe(false);
    expect(isSavedProgress({ version: 1, levels: { "1": { stars: 5, moves: 1, seconds: 1 } } })).toBe(false);
    expect(isSavedProgress({ version: 1, levels: { "1": "three stars" } })).toBe(false);
  });
});

describe("isBetterResult", () => {
  it("prefers more stars, then fewer moves, then less time", () => {
    expect(isBetterResult(rec(3, 9, 99), rec(2, 1, 1))).toBe(true);
    expect(isBetterResult(rec(2, 4, 99), rec(2, 5, 1))).toBe(true);
    expect(isBetterResult(rec(2, 4, 10), rec(2, 4, 20))).toBe(true);
    expect(isBetterResult(rec(2, 4, 20), rec(2, 4, 20))).toBe(false);
  });
});

describe("recordResult", () => {
  it("stores a first result", () => {
    expect(recordResult(emptyProgress, 1, rec(2, 5, 30)).levels["1"]).toEqual(rec(2, 5, 30));
  });

  it("replaces a worse result", () => {
    const before: SavedProgress = { version: 1, levels: { "1": rec(1, 9, 90) } };
    expect(recordResult(before, 1, rec(3, 4, 20)).levels["1"]).toEqual(rec(3, 4, 20));
  });

  it("keeps the saved result (same object) when the new one is not better", () => {
    const before: SavedProgress = { version: 1, levels: { "1": rec(3, 4, 20) } };
    expect(recordResult(before, 1, rec(2, 3, 10))).toBe(before);
  });

  it("does not mutate the original", () => {
    recordResult(emptyProgress, 1, rec(3, 4, 20));
    expect(emptyProgress.levels).toEqual({});
  });
});