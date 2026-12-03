/** A function that returns a number in [0, 1) each time it is called. */
export type Rng = () => number;

/**
 * Mulberry32: a tiny seeded random number generator.
 * The same seed always produces the same sequence, which is what makes
 * generated levels (and the Daily Puzzle) reproducible.
 */
export function createRng(seed: number): Rng {
  // Scramble the seed first so nearby seeds (like consecutive dates) give unrelated sequences.
  let state = Math.imul(seed | 0, 0x9e3779b1) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random whole number from min to max, both included. */
export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Returns a shuffled COPY (Fisher-Yates); the input array is left untouched. */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = copy[i];
    const b = copy[j];
    if (a === undefined || b === undefined) continue;
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
}