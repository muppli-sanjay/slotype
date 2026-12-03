import { difficultyLabel, formatDateKey, formatDuration, type LevelRecord, type RatedPuzzle } from "../game";
import styles from "./Generated.module.scss";

type DailyCardProps = {
  dateKey: number;
  puzzle: RatedPuzzle;
  /** Today's best saved result, if the player has already finished it. */
  record?: LevelRecord;
  onPlay: () => void;
};

export function DailyCard({ dateKey, puzzle, record, onPlay }: DailyCardProps) {
  return (
    <section className={styles.card} aria-label="Daily puzzle">
      <div className={styles.info}>
        <h2>Daily Puzzle</h2>
        <p className={styles.sub}>
          {formatDateKey(dateKey)} · {difficultyLabel(puzzle.rating)}
        </p>
        <p className={styles.sub}>
          {record
            ? `Your best: ${"★".repeat(record.stars)}${"☆".repeat(3 - record.stars)} · ${record.moves} moves · ${formatDuration(record.seconds)}`
            : "Everyone gets the same puzzle today."}
        </p>
      </div>
      <button type="button" className="btn" onClick={onPlay}>
        {record ? "Play again" : "Play today's puzzle"}
      </button>
    </section>
  );
}