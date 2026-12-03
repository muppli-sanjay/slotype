import type { ThemePreference } from "../hooks/useTheme";
import styles from "./ThemeToggle.module.scss";

const OPTIONS: readonly { value: ThemePreference; label: string }[] = [
  { value: "system", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

type ThemeToggleProps = {
  theme: ThemePreference;
  onChange: (theme: ThemePreference) => void;
};

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div className={styles.toggle} role="group" aria-label="Color theme">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={theme === option.value ? `${styles.option} ${styles.active}` : styles.option}
          aria-pressed={theme === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}