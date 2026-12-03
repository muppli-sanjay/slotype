import { difficultyLabel, type RatedPuzzle } from "../game";
import styles from "./Generated.module.scss";

/** Shows what the solver found out about a generated puzzle. */
export function PuzzleBadge({ puzzle }: { puzzle: RatedPuzzle }) {
  const { rating, solutionCount, countIsExact } = puzzle;
  const count = `${solutionCount}${countIsExact ? "" : "+"}`;

  return (
    <p className={styles.badge}>
      Difficulty: <strong>{difficultyLabel(rating)}</strong> · {count} possible{" "}
      {solutionCount === 1 && countIsExact ? "solution" : "solutions"}
    </p>
  );
}