import styles from "./Confetti.module.scss";

// Colors come from CSS variables, so confetti also looks right in dark mode.
const COLORS = ["--valid", "--priority", "--focus", "--invalid"] as const;
const PIECES = 28;

/** Pure-CSS confetti burst. Positions are computed from the index, so it renders the same every time. */
export function Confetti() {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {Array.from({ length: PIECES }, (_, i) => (
        <span
          key={i}
          className={styles.piece}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i % 7) * 0.12}s`,
            animationDuration: `${1.8 + (i % 5) * 0.25}s`,
            background: `var(${COLORS[i % COLORS.length] ?? "--valid"})`,
          }}
        />
      ))}
    </div>
  );
}