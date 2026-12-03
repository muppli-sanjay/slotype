import { useCallback, useMemo, useReducer, type ReactNode } from "react";
import { calculateStars, createInitialState, gameReducer, selectStatus, type Level } from "../game";
import { useTimer } from "../hooks/useTimer";
import { GameContext, type GameContextValue } from "./gameContext";

type GameProviderProps = {
  level: Level;
  children: ReactNode;
};

/** Holds the state of ONE level. Give it a `key` so switching levels starts fresh. */
export function GameProvider({ level, children }: GameProviderProps) {
  const [state, dispatch] = useReducer(gameReducer, level, createInitialState);

  const status = selectStatus(state);
  const { seconds, reset: resetTimer } = useTimer(status === "playing");
  const stars = status === "complete" ? calculateStars(state.level, state.moves, seconds) : null;

  const place = useCallback(
    (bookingId: string, roomId: string, start: number) =>
      dispatch({ type: "PLACE", bookingId, roomId, start }),
    [],
  );
  const remove = useCallback((bookingId: string) => dispatch({ type: "REMOVE", bookingId }), []);
  const undo = useCallback(() => dispatch({ type: "UNDO" }), []);
  const redo = useCallback(() => dispatch({ type: "REDO" }), []);
  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
    resetTimer();
  }, [resetTimer]);

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      status,
      stars,
      seconds,
      canUndo: status === "playing" && state.past.length > 0,
      canRedo: status === "playing" && state.future.length > 0,
      place,
      remove,
      undo,
      redo,
      reset,
    }),
    [state, status, stars, seconds, place, remove, undo, redo, reset],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}