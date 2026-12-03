import { hasOverlap } from "./overlap";
import { createRng, randInt, shuffle, type Rng } from "./random";
import { slotLabel } from "./time";
import type { Booking, Level, Placement, Room } from "./types";

export type GeneratorOptions = {
  /** Same seed + same options = the exact same level. */
  seed: number;
  /** Level id of the result. Defaults to the seed. */
  id?: number;
  title?: string;
  /** Number of rooms (1 to 4). */
  rooms: number;
  /** Number of time slots (rows), 2 to 24. */
  slotCount: number;
  /** About how many cards to create. */
  cards: number;
  /** Share of the usable grid cells the cards fill (0 to 1). Higher = harder. */
  fillRatio: number;
  /** Number of single slots put under maintenance. */
  blockedCells?: number;
  /** How many cards get the priority flag. */
  priorityCards?: number;
  /** Move limit = number of cards + this. Leave out for no move limit. */
  moveSlack?: number;
};

export type GeneratedLevel = {
  level: Level;
  /** The solved timetable the level was cut from, proof that it can be solved. */
  solution: Placement[];
};

const ROOM_TEMPLATES = [
  { name: "Main Hall", capacity: 40 },
  { name: "Seminar Room", capacity: 30 },
  { name: "Computer Lab", capacity: 20 },
  { name: "Green Room", capacity: 12 },
] as const;

const TITLES = [
  "Principal needs the hall, no exceptions",
  "Dance club, again",
  "Robotics demo (sparks expected)",
  "Quiet study group (not quiet)",
  "Tea break (non-negotiable)",
  "Mime troupe, loudly",
  "Chai stall inventory",
  "Lost ID card enquiry",
  "Poetry open mic",
  "Sound check (again)",
  "Banner making",
  "Hackathon kickoff",
  "Printer troubles",
  "Judges briefing",
  "Cake cutting committee",
  "Emcee rehearsal",
  "Stage crew call",
  "Rangoli setup crew",
  "Debate warm-up",
  "Quiz club finals",
  "Alumni reunion planning",
  "Photo booth testing",
  "Volunteer huddle",
  "Sponsor meet and greet",
];

const MAX_DURATION = 4;

type Run = { roomIndex: number; start: number; length: number };
type Piece = { roomIndex: number; start: number; duration: number };

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/** Stretches of consecutive, non-blocked slots in each room. */
function findFreeRuns(rooms: readonly Room[], slotCount: number): Run[] {
  const runs: Run[] = [];
  rooms.forEach((room, roomIndex) => {
    let runStart: number | null = null;
    for (let slot = 0; slot <= slotCount; slot++) {
      const free = slot < slotCount && !hasOverlap({ start: slot, end: slot + 1 }, room.blocked);
      if (free && runStart === null) runStart = slot;
      if (!free && runStart !== null) {
        runs.push({ roomIndex, start: runStart, length: slot - runStart });
        runStart = null;
      }
    }
  });
  return runs;
}

/** Card lengths that add up to exactly `fillCells`, each between 1 and `maxDuration`. */
function makeDurations(rng: Rng, wantedCards: number, fillCells: number, maxDuration: number): number[] {
  const cards = clamp(wantedCards, Math.ceil(fillCells / maxDuration), fillCells);
  const durations = new Array<number>(cards).fill(1);
  let extra = fillCells - cards;
  while (extra > 0) {
    const growable = durations.flatMap((d, i) => (d < maxDuration ? [i] : []));
    const pick = growable[Math.floor(rng() * growable.length)];
    if (pick === undefined) break;
    durations[pick] = (durations[pick] ?? 0) + 1;
    extra--;
  }
  return durations;
}

/**
 * Packs the cards into the free runs at random.
 * Returns null if some card doesn't fit anywhere (the caller then tries again).
 */
function packPieces(rng: Rng, durations: readonly number[], runs: readonly Run[]): Piece[] | null {
  const remaining = runs.map((run) => run.length);
  const perRun: number[][] = runs.map(() => []);

  // Longest cards first: they are the hardest to fit.
  const ordered = shuffle(rng, durations).sort((a, b) => b - a);
  for (const duration of ordered) {
    const fits = remaining.flatMap((space, i) => (space >= duration ? [i] : []));
    const chosen = fits[Math.floor(rng() * fits.length)];
    if (chosen === undefined) return null;
    remaining[chosen] = (remaining[chosen] ?? 0) - duration;
    perRun[chosen]?.push(duration);
  }

  // Inside each run: random card order, with the leftover free cells scattered between the cards.
  const pieces: Piece[] = [];
  runs.forEach((run, runIndex) => {
    const cards = shuffle(rng, perRun[runIndex] ?? []);
    const gaps = new Array<number>(cards.length + 1).fill(0);
    for (let i = 0; i < (remaining[runIndex] ?? 0); i++) {
      const g = Math.floor(rng() * gaps.length);
      gaps[g] = (gaps[g] ?? 0) + 1;
    }
    let cursor = run.start;
    cards.forEach((duration, i) => {
      cursor += gaps[i] ?? 0;
      pieces.push({ roomIndex: run.roomIndex, start: cursor, duration });
      cursor += duration;
    });
  });
  return pieces;
}

function titleFor(index: number, pool: readonly string[]): string {
  const base = pool[index % pool.length] ?? "Booking";
  return index < pool.length ? base : `${base} #${Math.floor(index / pool.length) + 1}`;
}

/**
 * Builds a level that is solvable by construction:
 *  1. make rooms and mark some cells as maintenance,
 *  2. fill the grid with a SOLVED timetable (cards packed into the free cells),
 *  3. turn each placed card into a booking (seats never exceed its room's capacity),
 *  4. shuffle the cards into a queue.
 * The solved timetable is returned too, so tests can prove the level is solvable.
 */
export function generateLevel(options: GeneratorOptions): GeneratedLevel {
  const rng = createRng(options.seed);
  const roomCount = clamp(Math.round(options.rooms), 1, ROOM_TEMPLATES.length);
  const slotCount = clamp(Math.round(options.slotCount), 2, 24);

  // 1. Rooms and maintenance cells.
  const allCells = Array.from({ length: roomCount * slotCount }, (_, i) => ({
    roomIndex: Math.floor(i / slotCount),
    slot: i % slotCount,
  }));
  const blockedCount = clamp(Math.round(options.blockedCells ?? 0), 0, Math.floor(allCells.length / 4));
  const blockedCells = shuffle(rng, allCells).slice(0, blockedCount);

  const rooms: Room[] = ROOM_TEMPLATES.slice(0, roomCount).map((template, roomIndex) => ({
    id: `room${roomIndex + 1}`,
    name: template.name,
    capacity: template.capacity,
    blocked: blockedCells
      .filter((cell) => cell.roomIndex === roomIndex)
      .map((cell) => ({ start: cell.slot, end: cell.slot + 1 }))
      .sort((a, b) => a.start - b.start),
  }));

  // 2. A solved timetable. If packing keeps failing, aim for a slightly emptier grid.
  const runs = findFreeRuns(rooms, slotCount);
  const usable = runs.reduce((sum, run) => sum + run.length, 0);
  const longestRun = runs.reduce((longest, run) => Math.max(longest, run.length), 1);
  const maxDuration = Math.min(MAX_DURATION, longestRun);

  let fillCells = clamp(Math.round(usable * options.fillRatio), 1, usable);
  let pieces: Piece[] | null = null;
  for (let attempt = 0; pieces === null; attempt++) {
    const durations = makeDurations(rng, Math.round(options.cards), fillCells, maxDuration);
    pieces = packPieces(rng, durations, runs);
    if (pieces === null && attempt % 20 === 19 && fillCells > 1) fillCells--;
  }

  // 3. Cards from the pieces. Seats always fit the room the piece sits in.
  const cards = pieces.map((piece) => {
    const capacity = rooms[piece.roomIndex]?.capacity ?? 10;
    const seats =
      rng() < 0.4
        ? randInt(rng, Math.max(1, capacity - 3), capacity) // near capacity: only big rooms can take it
        : randInt(rng, Math.max(1, Math.ceil(capacity * 0.35)), capacity);
    return { ...piece, seats, priority: false };
  });

  // Priority cards: only cards that already finish early in the solution can be priority.
  const priorityCutoff = Math.ceil(slotCount / 2);
  const earlyCards = shuffle(
    rng,
    cards.filter((card) => card.start + card.duration <= priorityCutoff),
  ).slice(0, Math.max(0, Math.round(options.priorityCards ?? 0)));
  for (const card of earlyCards) card.priority = true;

  // 4. Shuffle into the queue and name the cards.
  const queue = shuffle(rng, cards);
  const titles = shuffle(rng, TITLES);
  const bookings: Booking[] = [];
  const solution: Placement[] = [];
  queue.forEach((card, index) => {
    const id = `g${index + 1}`;
    bookings.push({
      id,
      title: titleFor(index, titles),
      duration: card.duration,
      seats: card.seats,
      ...(card.priority ? { priority: true } : {}),
    });
    solution.push({ bookingId: id, roomId: rooms[card.roomIndex]?.id ?? "", start: card.start });
  });

  const tips: string[] = [];
  if (blockedCount > 0) tips.push("Hatched cells are under maintenance.");
  if (earlyCards.length > 0) {
    tips.push(`Priority cards (★) must finish by ${slotLabel(priorityCutoff)}.`);
  }

  const level: Level = {
    id: options.id ?? options.seed,
    title: options.title ?? "Generated level",
    ...(tips.length > 0 ? { tip: tips.join(" ") } : {}),
    slotCount,
    rooms,
    bookings,
    ...(options.moveSlack !== undefined ? { moveLimit: bookings.length + options.moveSlack } : {}),
    ...(earlyCards.length > 0 ? { priorityCutoff } : {}),
  };

  return { level, solution };
}