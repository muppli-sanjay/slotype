import { useCallback } from "react";
import { emptyProgress, isSavedProgress, recordResult, type LevelRecord, type SavedProgress } from "../game";
import { useLocalStorage } from "./useLocalStorage";

export const DAILY_STORAGE_KEY = "slot-puzzle:daily:v1";

/** Best result per day. Stored like level progress, but keyed by date (20261201) and kept separate. */
export function useDailyProgress() {
  const [progress, setProgress] = useLocalStorage<SavedProgress>(
    DAILY_STORAGE_KEY,
    emptyProgress,
    isSavedProgress,
  );

  const saveResult = useCallback(
    (dateKey: number, result: LevelRecord) =>
      setProgress((current) => recordResult(current, dateKey, result)),
    [setProgress],
  );

  return { progress, saveResult };
}