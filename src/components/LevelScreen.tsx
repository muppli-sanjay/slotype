import { useEffect, type ReactNode } from "react";
import { useGame } from "../context/gameContext";
import { useProgress } from "../context/progressContext";
import { formatDuration, type LevelRecord } from "../game";
import { Confetti } from "./Confetti";
import { LevelView } from "./LevelView";
import styles from "./LevelScreen.module.scss";

type LevelScreenProps = {
  onBack: () => void;
  backLabel?: string;
  /** Present only when there is a next level / new puzzle to go to. */
  onNext?: () => void;
  nextLabel?: string;
  /** Where to save a finished level's result. Defaults to the normal level progress. */
  onResult?: (levelId: number, result: LevelRecord) => void;
  /** Replaces the "Level 3: Title" heading (used by generated puzzles). */
  heading?: string;
  /** Extra content inside the win banner (the Daily Puzzle share button). */
  winExtra?: ReactNode;
};

/** One level: HUD (moves, time, buttons), the board, and the result banner. */
export function LevelScreen({
  onBack,
  backLabel = "← Levels",
  onNext,
  nextLabel = "Next level →",
  onResult,
  heading,
  winExtra,
}: LevelScreenProps) {
  const { state, status, stars, seconds, canUndo, canRedo, place, remove, undo, redo, reset } =
    useGame();
  const { saveResult } = useProgress();
  const { level, placements, moves } = state;
  const save = onResult ?? saveResult;

  // When the level is completed, save the result. Saving is idempotent (only a
  // better result replaces the old one), so running twice in dev StrictMode is harmless.
  useEffect(() => {
    if (status === "complete" && stars !== null) {
      save(level.id, { stars, moves, seconds });
    }
  }, [status, stars, moves, seconds, level.id, save]);

  return (
    <div className={styles.screen}>
      <div className={styles.hud} role="group" aria-label="Level controls">
        <button type="button" className={styles.button} onClick={onBack}>
          {backLabel}
        </button>
        <p className={styles.stat}>
          Moves: <strong>{moves}</strong>
          {level.moveLimit !== undefined && <strong> / {level.moveLimit}</strong>}
        </p>
        <p className={styles.stat}>
          Time: <strong>{formatDuration(seconds)}</strong>
        </p>
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={undo} disabled={!canUndo}>
            Undo
          </button>
          <button type="button" className={styles.button} onClick={redo} disabled={!canRedo}>
            Redo
          </button>
          <button type="button" className={styles.button} onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      {status === "complete" && stars !== null && (
        <>
          <Confetti />
          <div className={`${styles.banner} ${styles.win}`} role="status">
            <h2>Level complete!</h2>
            <p className={styles.stars} aria-label={`${stars} out of 3 stars`}>
              {"★".repeat(stars)}
              {"☆".repeat(3 - stars)}
            </p>
            <p>
              {moves} moves in {formatDuration(seconds)}
            </p>
            <div className={styles.buttons}>
              <button type="button" className={styles.button} onClick={reset}>
                Play again
              </button>
              {onNext && (
                <button type="button" className={styles.button} onClick={onNext}>
                  {nextLabel}
                </button>
              )}
            </div>
            {winExtra}
          </div>
        </>
      )}

      {status === "failed" && (
        <div className={`${styles.banner} ${styles.lose}`} role="status">
          <h2>Out of moves!</h2>
          <p>You used every move before placing all the required cards.</p>
          <button type="button" className={styles.button} onClick={reset}>
            Try again
          </button>
        </div>
      )}

      <LevelView
        level={level}
        placements={placements}
        onPlace={place}
        onRemove={remove}
        locked={status !== "playing"}
        heading={heading}
      />
    </div>
  );
}