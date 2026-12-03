import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PracticeCard } from "./PracticeCard";

describe("PracticeCard", () => {
  it("offers all three difficulties and reports the chosen one", async () => {
    const onPlay = vi.fn();
    render(<PracticeCard onPlay={onPlay} />);
    await userEvent.click(screen.getByRole("button", { name: "Hard" }));
    expect(onPlay).toHaveBeenCalledWith("hard");
    expect(screen.getByRole("button", { name: "Easy" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Medium" })).toBeInTheDocument();
  });
});