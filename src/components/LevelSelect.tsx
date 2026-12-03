import { useState } from "react";
import { useProgress } from "../context/progressContext";
import { formatDuration, isLevelUnlocked, totalStars, type Level, type LevelRecord } from "../game";
import styles from "./LevelSelect.module.scss";

type LevelSelectProps = {
  levels: readonly Level[];
  /** Called with the index (not the id) of the chosen level. */
  onSelect: (index: number) => void;
};

function tileLabel(level: Level, record: LevelRecord | undefined, unlocked: boolean): string {
  const base = `Level ${level.id}: ${level.title ?? "Untitled"}.`;
  if (record) return `${base} ${record.stars} of 3 stars.`;
  return unlocked ? base : `${base} Locked.`;
}

export function LevelSelect({ levels, onSelect }: LevelSelectProps) {
  const { progress, resetProgress } = useProgress();
  // Dev-only switch so you can test any level without unlocking them in order.
  const [devUnlockAll, setDevUnlockAll] = useState(false);

  function handleReset() {
    if (window.confirm("Erase all saved stars and results?")) resetProgress();
  }

  return (
    <section className={styles.select} aria-label="Level select">
      <header className={styles.header}>
        <h2>Choose a level</h2>
        <p className={styles.total}>
          Stars: {totalStars(levels, progress)} / {levels.length * 3}
        </p>
      </header>

      <ol className={styles.grid}>
        {levels.map((level, index) => {
          const record = progress.levels[String(level.id)];
          const unlocked = devUnlockAll || isLevelUnlocked(levels, progress, index);

          return (
            <li key={level.id}>
              <button
                type="button"
                className={styles.tile}
                disabled={!unlocked}
                aria-label={tileLabel(level, record, unlocked)}
                onClick={() => onSelect(index)}
              >
                <span className={styles.number}>{level.id}</span>
                <span className={styles.name}>{level.title}</span>
                {record && (
                  <>
                    <span className={styles.stars} aria-hidden="true">
                      {"★".repeat(record.stars)}
                      {"☆".repeat(3 - record.stars)}
                    </span>
                    <span className={styles.best}>
                      {record.moves} moves · {formatDuration(record.seconds)}
                    </span>
                  </>
                )}
                {!record && !unlocked && <span className={styles.locked}>Locked</span>}
              </button>
            </li>
          );
        })}
      </ol>

      <div className={styles.tools}>
        {import.meta.env.DEV && (
          <label>
            <input
              type="checkbox"
              checked={devUnlockAll}
              onChange={(event) => setDevUnlockAll(event.target.checked)}
            />{" "}
            Dev: unlock all levels
          </label>
        )}
        <button type="button" className={styles.reset} onClick={handleReset}>
          Reset progress
        </button>
      </div>
    </section>
  );
}