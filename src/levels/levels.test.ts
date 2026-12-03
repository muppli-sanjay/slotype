import { describe, expect, it } from "vitest";
import { createInitialState, gameReducer, selectStatus, type Action } from "../game";
import { levels } from "./index";
import { solutions } from "./solutions";

it("has levels 1 to 10 in order", () => {
  expect(levels.map((level) => level.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

describe.each(levels)("level $id", (level) => {
  it("has a title and a tip", () => {
    expect(level.title).toBeTruthy();
    expect(level.tip).toBeTruthy();
  });

  it("has unique booking ids", () => {
    const ids = level.bookings.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is solved by its stored solution, move by move, within the move limit", () => {
    const solution = solutions[level.id];
    if (!solution) throw new Error(`No solution stored for level ${level.id}`);

    const actions = solution.map(
      (p): Action => ({ type: "PLACE", bookingId: p.bookingId, roomId: p.roomId, start: p.start }),
    );
    const final = actions.reduce(gameReducer, createInitialState(level));

    // If any placement were invalid, or the limit hit first, `moves` would fall short.
    expect(final.moves).toBe(solution.length);
    expect(selectStatus(final)).toBe("complete");
  });
});