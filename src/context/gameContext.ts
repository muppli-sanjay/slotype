import { createContext, useContext } from "react";
import type { GameState, LevelStatus } from "../game";

export type GameContextValue = {
  state: GameState;
  status: LevelStatus;
  /** Stars earned. Only set once the level is complete. */
  stars: 1 | 2 | 3 | null;
  seconds: number;
  canUndo: boolean;
  canRedo: boolean;
  place: (bookingId: string, roomId: string, start: number) => void;
  remove: (bookingId: string) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
};

export const GameContext = createContext<GameContextValue | null>(null);

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (value === null) throw new Error("useGame must be used inside <GameProvider>");
  return value;
}