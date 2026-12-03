import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProgressProvider } from "../context/ProgressProvider";
import { levels } from "../levels";
import { LevelSelect } from "./LevelSelect";

const STORAGE_KEY = "slot-puzzle:progress:v1";

function renderSelect(onSelect: (index: number) => void = () => undefined) {
  render(
    <ProgressProvider>
      <LevelSelect levels={levels} onSelect={onSelect} />
    </ProgressProvider>,
  );
}

describe("LevelSelect", () => {
  beforeEach(() => localStorage.clear());

  it("only unlocks level 1 on a fresh save", () => {
    renderSelect();
    expect(screen.getByRole("button", { name: /^Level 1:/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Level 2:/ })).toBeDisabled();
  });

  it("unlocks the next level once a result is saved and shows its stars", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, levels: { "1": { stars: 2, moves: 4, seconds: 20 } } }),
    );
    renderSelect();
    expect(screen.getByRole("button", { name: /^Level 1:.*2 of 3 stars/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Level 2:/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Level 3:/ })).toBeDisabled();
  });

  it("reports the index of the chosen level", async () => {
    const onSelect = vi.fn();
    renderSelect(onSelect);
    await userEvent.click(screen.getByRole("button", { name: /^Level 1:/ }));
    expect(onSelect).toHaveBeenCalledWith(0);
  });
});