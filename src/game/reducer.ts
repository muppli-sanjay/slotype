import { placeBooking, removeBooking } from "./board";
import { canPlace } from "./placement";
import { getLevelStatus, type LevelStatus } from "./progress";
import type { Action, Level, Placement } from "./types";

export type GameState = {
  level: Level;
  /** What is on the grid right now. */
  placements: Placement[];
  /** Earlier layouts, oldest first (the undo stack). */
  past: Placement[][];
  /** Layouts that were undone, next-to-redo first (the redo stack). */
  future: Placement[][];
  moves: number;
};

export function createInitialState(level: Level): GameState {
  return { level, placements: [], past: [], future: [], moves: 0 };
}

export function selectStatus(state: GameState): LevelStatus {
  return getLevelStatus(state.level, state.placements, state.moves);
}

/** Applies a new layout as one move: saves the old one for undo, clears redo. */
function commit(state: GameState, placements: Placement[]): GameState {
  return {
    ...state,
    placements,
    past: [...state.past, state.placements],
    future: [],
    moves: state.moves + 1,
  };
}

/**
 * Pure and immutable: always returns a new state object, or the very same
 * `state` object when the action does nothing.
 */
export function gameReducer(state: GameState, action: Action): GameState {
  if (action.type === "RESET") return createInitialState(state.level);

  // Once the level is complete or failed, only RESET does anything.
  if (selectStatus(state) !== "playing") return state;

  switch (action.type) {
    case "PLACE": {
      const booking = state.level.bookings.find((b) => b.id === action.bookingId);
      if (!booking) return state;

      // Dropping a card back on its current spot is not a move.
      const current = state.placements.find((p) => p.bookingId === action.bookingId);
      if (current && current.roomId === action.roomId && current.start === action.start) {
        return state;
      }

      const verdict = canPlace(state.level, state.placements, booking, action.roomId, action.start);
      if (!verdict.valid) return state;

      return commit(
        state,
        placeBooking(state.placements, action.bookingId, action.roomId, action.start),
      );
    }

    case "REMOVE": {
      if (!state.placements.some((p) => p.bookingId === action.bookingId)) return state;
      return commit(state, removeBooking(state.placements, action.bookingId));
    }

    case "UNDO": {
      const previous = state.past[state.past.length - 1];
      if (!previous) return state;
      return {
        ...state,
        placements: previous,
        past: state.past.slice(0, -1),
        future: [state.placements, ...state.future],
      };
    }

    case "REDO": {
      const next = state.future[0];
      if (!next) return state;
      return {
        ...state,
        placements: next,
        past: [...state.past, state.placements],
        future: state.future.slice(1),
      };
    }
  }
  
}