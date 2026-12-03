import { useState } from "react";
import { AboutPage } from "./components/AboutPage";
import { DailyCard } from "./components/DailyCard";
import { DailyShare } from "./components/DailyShare";
import { LevelScreen } from "./components/LevelScreen";
import { LevelSelect } from "./components/LevelSelect";
import { PracticeCard } from "./components/PracticeCard";
import { PuzzleBadge } from "./components/PuzzleBadge";
import { ThemeToggle } from "./components/ThemeToggle";
import { appInfo } from "./content/about";
import { GameProvider } from "./context/GameProvider";
import {
  difficultyLabel,
  generateForDifficulty,
  getDailyPuzzle,
  getDateKey,
  slotLabel,
  type Difficulty,
  type RatedPuzzle,
} from "./game";
import { useDailyProgress } from "./hooks/useDailyProgress";
import { useTheme } from "./hooks/useTheme";
import { levels } from "./levels";

/** Which screen is showing. `name` tells TypeScript which other fields exist. */
type Screen =
  | { name: "select" }
  | { name: "play"; levelIndex: number }
  | { name: "daily" }
  | { name: "practice"; difficulty: Difficulty; puzzle: RatedPuzzle }
  | { name: "about" };

/** Practice results are not saved anywhere. */
const ignoreResult = () => undefined;

/** Dev only: prints the generator's solution in the browser console so you can check a puzzle. */
function logSolution(puzzle: RatedPuzzle) {
  if (!import.meta.env.DEV) return;
  console.table(
    puzzle.solution.map((step) => ({
      card: puzzle.level.bookings.find((b) => b.id === step.bookingId)?.title,
      room: puzzle.level.rooms.find((r) => r.id === step.roomId)?.name,
      start: slotLabel(step.start),
    })),
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "select" });
  const [theme, setTheme] = useTheme();
  const [dateKey] = useState(() => getDateKey());
  const { progress: dailyProgress, saveResult: saveDaily } = useDailyProgress();

  const daily = getDailyPuzzle(dateKey); // built once, then cached

  const play = (levelIndex: number) => setScreen({ name: "play", levelIndex });
  const toMenu = () => setScreen({ name: "select" });

  const startDaily = () => {
    logSolution(daily);
    setScreen({ name: "daily" });
  };

  const startPractice = (difficulty: Difficulty) => {
    const seed = Math.floor(Math.random() * 1_000_000_000);
    const puzzle = generateForDifficulty(
      difficulty,
      seed,
      seed,
      `Practice puzzle (${difficultyLabel(difficulty)})`,
    );
    logSolution(puzzle);
    setScreen({ name: "practice", difficulty, puzzle });
  };

  const playing = screen.name === "play" ? levels[screen.levelIndex] : undefined;
  const nextIndex = screen.name === "play" ? screen.levelIndex + 1 : levels.length;

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/icon.png" alt="" className="brand-logo" width={44} height={44} />
          <div>
            <h1>{appInfo.name}</h1>
            <p className="tagline">{appInfo.tagline}</p>
          </div>
        </div>
        <div className="topbar-actions">
          {/* Only on the menu: opening About during a level would throw that level's progress away. */}
          {screen.name === "select" && (
            <button type="button" className="btn" onClick={() => setScreen({ name: "about" })}>
              About
            </button>
          )}
          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
      </header>

      {screen.name === "select" && (
        <>
          <p>You're the campus coordinator. The fest is in three days. Good luck.</p>
          <DailyCard
            dateKey={dateKey}
            puzzle={daily}
            record={dailyProgress.levels[String(dateKey)]}
            onPlay={startDaily}
          />
          <LevelSelect levels={levels} onSelect={play} />
          <PracticeCard onPlay={startPractice} />
        </>
      )}

      {screen.name === "about" && <AboutPage onBack={toMenu} />}

      {playing && (
        // `key` makes React throw away the old game state when the level changes.
        <GameProvider key={playing.id} level={playing}>
          <LevelScreen
            onBack={toMenu}
            onNext={nextIndex < levels.length ? () => play(nextIndex) : undefined}
          />
        </GameProvider>
      )}

      {screen.name === "daily" && (
        <>
          <PuzzleBadge puzzle={daily} />
          <GameProvider key={`daily-${dateKey}`} level={daily.level}>
            <LevelScreen
              onBack={toMenu}
              backLabel="← Menu"
              heading={daily.level.title}
              onResult={saveDaily}
              winExtra={<DailyShare dateKey={dateKey} />}
            />
          </GameProvider>
        </>
      )}

      {screen.name === "practice" && (
        <>
          <PuzzleBadge puzzle={screen.puzzle} />
          <GameProvider key={`practice-${screen.puzzle.level.id}`} level={screen.puzzle.level}>
            <LevelScreen
              onBack={toMenu}
              backLabel="← Menu"
              heading={screen.puzzle.level.title}
              onResult={ignoreResult}
              onNext={() => startPractice(screen.difficulty)}
              nextLabel="New puzzle →"
            />
          </GameProvider>
        </>
      )}
    </main>
  );
}