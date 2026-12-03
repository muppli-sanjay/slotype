import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GameProvider } from "../context/GameProvider";
import { ProgressProvider } from "../context/ProgressProvider";
import { testLevel } from "../game/fixtures";
import { LevelScreen } from "./LevelScreen";

function renderScreen(onBack: () => void = () => undefined) {
  return render(
    <ProgressProvider>
      <GameProvider level={testLevel}>
        <LevelScreen onBack={onBack} />
      </GameProvider>
    </ProgressProvider>,
  );
}

describe("LevelScreen", () => {
  beforeEach(() => localStorage.clear());

  it("shows the HUD at the start", () => {
    renderScreen();
    expect(screen.getByText(/^moves:/i)).toBeInTheDocument();
    expect(screen.getByText(/^time:/i)).toBeInTheDocument();
  });

  it("starts with undo and redo disabled and reset enabled", () => {
    renderScreen();
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Redo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset" })).toBeEnabled();
  });

  it("goes back to the level select when the back button is pressed", async () => {
    const onBack = vi.fn();
    renderScreen(onBack);
    await userEvent.click(screen.getByRole("button", { name: /levels/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});