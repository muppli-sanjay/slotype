import { describe, expect, it } from "vitest";
import { createRng, randInt, shuffle } from "./random";

describe("createRng", () => {
  it("gives the same sequence for the same seed", () => {
    const a = createRng(123);
    const b = createRng(123);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("gives different sequences for different seeds", () => {
    expect(createRng(1)()).not.toBe(createRng(2)());
  });

  it("stays within [0, 1)", () => {
    const rng = createRng(7);
    for (let i = 0; i < 1000; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("randInt", () => {
  it("includes both ends and never leaves the range", () => {
    const rng = createRng(5);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(randInt(rng, 2, 4));
    expect([...seen].sort()).toEqual([2, 3, 4]);
  });
});

describe("shuffle", () => {
  it("returns a permutation and leaves the input alone", () => {
    const input = [1, 2, 3, 4, 5, 6];
    const result = shuffle(createRng(9), input);
    expect(input).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("is repeatable for the same seed", () => {
    const items = ["a", "b", "c", "d", "e"];
    expect(shuffle(createRng(3), items)).toEqual(shuffle(createRng(3), items));
  });
});