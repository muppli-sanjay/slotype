import { DIFFICULTIES, difficultyLabel, type Difficulty } from "../game";
import styles from "./Generated.module.scss";

type PracticeCardProps = {
  onPlay: (difficulty: Difficulty) => void;
};

export function PracticeCard({ onPlay }: PracticeCardProps) {
  return (
    <section className={styles.card} aria-label="Practice">
      <div className={styles.info}>
        <h2>Practice</h2>
        <p className={styles.sub}>A fresh random puzzle every time. Results aren't saved.</p>
      </div>
      <div className={styles.buttons}>
        {DIFFICULTIES.map((difficulty) => (
          <button key={difficulty} type="button" className="btn" onClick={() => onPlay(difficulty)}>
            {difficultyLabel(difficulty)}
          </button>
        ))}
      </div>
    </section>
  );
}