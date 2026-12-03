import { describe, expect, it } from "vitest";
import { isCellData } from "./dnd";

describe("isCellData", () => {
  it("accepts a well-formed cell", () => {
    expect(isCellData({ kind: "cell", roomId: "A", slot: 2 })).toBe(true);
  });

  it("rejects other shapes", () => {
    expect(isCellData(undefined)).toBe(false);
    expect(isCellData(null)).toBe(false);
    expect(isCellData("cell")).toBe(false);
    expect(isCellData({ kind: "cell", roomId: "A" })).toBe(false);
    expect(isCellData({ kind: "queue", roomId: "A", slot: 2 })).toBe(false);
  });
});