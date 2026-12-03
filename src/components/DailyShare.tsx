import { useState } from "react";
import { useGame } from "../context/gameContext";
import { buildShareText } from "../game";
import styles from "./Generated.module.scss";

/** Shown inside the win banner of the Daily Puzzle: a copyable, spoiler-light result. */
export function DailyShare({ dateKey }: { dateKey: number }) {
  const { state, stars, seconds } = useGame();
  const [status, setStatus] = useState("");

  if (stars === null) return null;

  const text = buildShareText({
    level: state.level,
    placements: state.placements,
    dateKey,
    stars,
    moves: state.moves,
    seconds,
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied to clipboard!");
    } catch {
      // Clipboard access can be blocked (for example on plain http). The text is selectable above.
      setStatus("Couldn't copy automatically. Select the text above and copy it.");
    }
  }

  return (
    <div className={styles.share}>
      <pre className={styles.preview}>{text}</pre>
      <button type="button" className="btn" onClick={copy}>
        Copy result
      </button>
      <p className={styles.copyStatus} role="status">
        {status}
      </p>
    </div>
  );
}