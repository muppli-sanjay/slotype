import { describe, expect, it } from "vitest";
import { testLevel } from "./fixtures";
import { createInitialState, gameReducer, selectStatus, type GameState } from "./reducer";
import type { Action, Level } from "./types";

const place = (bookingId: string, roomId: string, start: number): Action => ({
  type: "PLACE",
  bookingId,
  roomId,
  start,
});

function run(level: Level, actions: Action[]): GameState {
  return actions.reduce(gameReducer, createInitialState(level));
}

describe("gameReducer", () => {
  it("starts empty", () => {
    const state = createInitialState(testLevel);
    expect(state).toMatchObject({ placements: [], past: [], future: [], moves: 0 });
  });

  it("PLACE adds the card and counts one move", () => {
    const state = run(testLevel, [place("b1", "A", 0)]);
    expect(state.placements).toEqual([{ bookingId: "b1", roomId: "A", start: 0 }]);
    expect(state.moves).toBe(1);
    expect(state.past).toHaveLength(1);
  });

  it("PLACE ignores invalid placements and returns the same state", () => {
    const state = createInitialState(testLevel);
    // b1 has 20 seats, room B holds only 10.
    expect(gameReducer(state, place("b1", "B", 0))).toBe(state);
  });

  it("PLACE ignores unknown bookings", () => {
    const state = createInitialState(testLevel);
    expect(gameReducer(state, place("nope", "A", 0))).toBe(state);
  });

  it("dropping a card on its current spot is not a move", () => {
    const state = run(testLevel, [place("b1", "A", 0)]);
    expect(gameReducer(state, place("b1", "A", 0))).toBe(state);
  });

  it("moving a placed card replaces it and counts as a move", () => {
    const state = run(testLevel, [place("b1", "A", 0), place("b1", "A", 4)]);
    expect(state.placements).toEqual([{ bookingId: "b1", roomId: "A", start: 4 }]);
    expect(state.moves).toBe(2);
  });

  it("REMOVE takes a card off the grid and counts a move", () => {
    const state = run(testLevel, [place("b1", "A", 0), { type: "REMOVE", bookingId: "b1" }]);
    expect(state.placements).toEqual([]);
    expect(state.moves).toBe(2);
  });

  it("REMOVE of a card that isn't placed does nothing", () => {
    const state = createInitialState(testLevel);
    expect(gameReducer(state, { type: "REMOVE", bookingId: "b1" })).toBe(state);
  });

  it("UNDO restores the previous layout but does not refund the move", () => {
    const state = run(testLevel, [place("b1", "A", 0), place("b2", "B", 0), { type: "UNDO" }]);
    expect(state.placements).toEqual([{ bookingId: "b1", roomId: "A", start: 0 }]);
    expect(state.moves).toBe(2);
    expect(state.future).toHaveLength(1);
  });

  it("REDO reapplies an undone layout without adding a move", () => {
    const state = run(testLevel, [
      place("b1", "A", 0),
      place("b2", "B", 0),
      { type: "UNDO" },
      { type: "REDO" },
    ]);
    expect(state.placements).toHaveLength(2);
    expect(state.moves).toBe(2);
    expect(state.future).toHaveLength(0);
  });

  it("a new move clears the redo stack", () => {
    const state = run(testLevel, [place("b1", "A", 0), { type: "UNDO" }, place("b2", "B", 0)]);
    expect(state.future).toEqual([]);
  });

  it("UNDO and REDO with empty stacks do nothing", () => {
    const state = createInitialState(testLevel);
    expect(gameReducer(state, { type: "UNDO" })).toBe(state);
    expect(gameReducer(state, { type: "REDO" })).toBe(state);
  });

  it("does not mutate the previous state", () => {
    const before = createInitialState(testLevel);
    gameReducer(before, place("b1", "A", 0));
    expect(before.placements).toEqual([]);
    expect(before.moves).toBe(0);
  });

  it("RESET clears everything", () => {
    const state = run(testLevel, [place("b1", "A", 0), { type: "RESET" }]);
    expect(state).toEqual(createInitialState(testLevel));
  });

  it("completes the level and then locks the board", () => {
    const done = run(testLevel, [place("b1", "A", 0), place("b2", "B", 0), place("b3", "A", 2)]);
    expect(selectStatus(done)).toBe("complete");
    // b4 would normally fit, but the level is over.
    expect(gameReducer(done, place("b4", "B", 3))).toBe(done);
    expect(gameReducer(done, { type: "UNDO" })).toBe(done);
  });

  it("fails when the move limit is used up without completing", () => {
    const limited: Level = { ...testLevel, moveLimit: 2 };
    const state = run(limited, [place("b1", "A", 0), place("b2", "B", 0)]);
    expect(selectStatus(state)).toBe("failed");
    expect(gameReducer(state, place("b3", "A", 2))).toBe(state);
    expect(gameReducer(state, { type: "UNDO" })).toBe(state);
    // Reset is always allowed.
    expect(gameReducer(state, { type: "RESET" })).toEqual(createInitialState(limited));
  });

  it("finishing on the last allowed move counts as complete", () => {
    const limited: Level = { ...testLevel, moveLimit: 3 };
    const state = run(limited, [place("b1", "A", 0), place("b2", "B", 0), place("b3", "A", 2)]);
    expect(selectStatus(state)).toBe("complete");
  });
});