import { useCallback, useMemo, type ReactNode } from "react";
import { emptyProgress, isSavedProgress, recordResult, type LevelRecord, type SavedProgress } from "../game";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { ProgressContext, type ProgressContextValue } from "./progressContext";

const STORAGE_KEY = "slot-puzzle:progress:v1";

/** Saved results for all levels, kept in localStorage. */
export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useLocalStorage<SavedProgress>(
    STORAGE_KEY,
    emptyProgress,
    isSavedProgress,
  );

  const saveResult = useCallback(
    (levelId: number, result: LevelRecord) =>
      setProgress((current) => recordResult(current, levelId, result)),
    [setProgress],
  );
  const resetProgress = useCallback(() => setProgress(emptyProgress), [setProgress]);

  const value = useMemo<ProgressContextValue>(
    () => ({ progress, saveResult, resetProgress }),
    [progress, saveResult, resetProgress],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}