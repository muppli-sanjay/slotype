import { rateDifficulty, type Difficulty } from "./difficulty";
import { generateLevel, type GeneratedLevel, type GeneratorOptions } from "./generator";
import { solveLevel } from "./solver";

/** Generator settings for each difficulty (everything except the seed, id and title). */
export type PresetOptions = Omit<GeneratorOptions, "seed" | "id" | "title">;

export const PRESETS: Readonly<Record<Difficulty, PresetOptions>> = {
  easy: { rooms: 2, slotCount: 6, cards: 4, fillRatio: 0.55 },
  medium: {
    rooms: 2,
    slotCount: 8,
    cards: 5,
    fillRatio: 0.95,
    blockedCells: 2,
    priorityCards: 1,
    moveSlack: 3,
  },
  hard: {
    rooms: 3,
    slotCount: 8,
    cards: 7,
    fillRatio: 1,
    blockedCells: 4,
    priorityCards: 2,
    moveSlack: 2,
  },
};

/** A generated level together with what the solver says about it. */
export type RatedPuzzle = GeneratedLevel & {
  rating: Difficulty | null;
  solutionCount: number;
  /** False means "at least this many" (the solver hit its limit). */
  countIsExact: boolean;
};

const MAX_ATTEMPTS = 40;

/**
 * Generates a level, asks the solver to rate it, and tries again with the next
 * seed until the rating matches the wanted difficulty (or attempts run out).
 * Fully deterministic: the same (difficulty, seed) always gives the same level.
 */
export function generateForDifficulty(
  difficulty: Difficulty,
  seed: number,
  id: number = seed,
  title?: string,
): RatedPuzzle {
  const attempt = (n: number): RatedPuzzle => {
    const generated = generateLevel({ ...PRESETS[difficulty], seed: seed + n * 7919, id, title });
    const result = solveLevel(generated.level);
    return {
      ...generated,
      rating: rateDifficulty(generated.level, result),
      solutionCount: result.count,
      countIsExact: result.complete,
    };
  };

  let puzzle = attempt(0);
  for (let n = 1; n < MAX_ATTEMPTS && puzzle.rating !== difficulty; n++) {
    puzzle = attempt(n);
  }
  return puzzle;
}