import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getDailyPuzzle } from "../game";
import { DailyCard } from "./DailyCard";

const puzzle = getDailyPuzzle(20261201); // a Tuesday, so Easy

describe("DailyCard", () => {
  it("shows the date and difficulty and starts the puzzle", async () => {
    const onPlay = vi.fn();
    render(<DailyCard dateKey={20261201} puzzle={puzzle} onPlay={onPlay} />);
    expect(screen.getByText(/2026-12-01/)).toBeInTheDocument();
    expect(screen.getByText(/Easy/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /play today/i }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it("shows the saved best result and offers to play again", () => {
    render(
      <DailyCard
        dateKey={20261201}
        puzzle={puzzle}
        record={{ stars: 2, moves: 9, seconds: 72 }}
        onPlay={() => undefined}
      />,
    );
    expect(screen.getByText(/9 moves/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play again" })).toBeInTheDocument();
  });
});