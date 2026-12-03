import { createContext, useContext } from "react";
import type { LevelRecord, SavedProgress } from "../game";

export type ProgressContextValue = {
  progress: SavedProgress;
  saveResult: (levelId: number, result: LevelRecord) => void;
  resetProgress: () => void;
};

export const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (value === null) throw new Error("useProgress must be used inside <ProgressProvider>");
  return value;
}