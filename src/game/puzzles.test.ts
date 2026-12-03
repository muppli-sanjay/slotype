import { describe, expect, it } from "vitest";
import { DIFFICULTIES } from "./difficulty";
import { generateForDifficulty } from "./puzzles";
import { solveLevel } from "./solver";

describe("generateForDifficulty", () => {
  it("hits the wanted rating for a spread of seeds", () => {
    for (const difficulty of DIFFICULTIES) {
      for (let i = 0; i < 25; i++) {
        expect(generateForDifficulty(difficulty, 500 + i * 13).rating).toBe(difficulty);
      }
    }
  });

  it("reports the solver's real solution count", () => {
    const puzzle = generateForDifficulty("hard", 77);
    expect(solveLevel(puzzle.level).count).toBe(puzzle.solutionCount);
    expect(puzzle.solutionCount).toBeGreaterThanOrEqual(1);
  });

  it("is deterministic", () => {
    expect(generateForDifficulty("medium", 42)).toEqual(generateForDifficulty("medium", 42));
  });

  it("uses the id and title it is given", () => {
    const puzzle = generateForDifficulty("easy", 5, 20261201, "Daily Puzzle");
    expect(puzzle.level.id).toBe(20261201);
    expect(puzzle.level.title).toBe("Daily Puzzle");
  });

  it("makes harder levels bigger and tighter", () => {
    const easy = generateForDifficulty("easy", 9).level;
    const hard = generateForDifficulty("hard", 9).level;
    expect(hard.bookings.length).toBeGreaterThan(easy.bookings.length);
    expect(hard.moveLimit).toBeDefined();
  });
});