import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { previewDrop } from "../game";
import { testLevel } from "../game/fixtures";
import { PlacementPanel } from "./PlacementPanel";
import type { Booking } from "../game";

function getBooking(): Booking {
  const found = testLevel.bookings.find((b) => b.id === "b1");
  if (!found) throw new Error("Missing fixture booking b1");
  return found;
}
const booking = getBooking(); // typed Booking, never undefined
if (!booking) throw new Error("Missing fixture booking b1");

function renderPanel(overrides: Partial<ComponentProps<typeof PlacementPanel>> = {}) {
  const props: ComponentProps<typeof PlacementPanel> = {
    level: testLevel,
    booking: booking!,
    isPlaced: false,
    target: { roomId: "A", start: 0 },
    preview: previewDrop(testLevel, [], booking!.id, "A", 0),
    onTargetChange: vi.fn(),
    onConfirm: vi.fn(),
    onRemove: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
  render(<PlacementPanel {...props} />);
  return props;
}

describe("PlacementPanel", () => {
  it("says a valid spot works and enables the place button", () => {
    renderPanel();
    expect(screen.getByText("This spot works.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place here" })).toBeEnabled();
  });

  it("shows the reason and disables placing for an invalid spot", () => {
    // b1 has 20 seats; room B holds 10.
    renderPanel({
      target: { roomId: "B", start: 0 },
      preview: previewDrop(testLevel, [], booking.id, "B", 0),
    });
    expect(screen.getByText("Too many people for this room.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place here" })).toBeDisabled();
  });

  it("offers move and remove for a card that is already placed", () => {
    renderPanel({ isPlaced: true });
    expect(screen.getByRole("button", { name: "Move here" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Take off the grid" })).toBeInTheDocument();
  });

  it("moves focus into the panel when it opens", () => {
    renderPanel();
    expect(screen.getByLabelText("Room")).toHaveFocus();
  });

  it("cancels on Escape", async () => {
    const props = renderPanel();
    await userEvent.keyboard("{Escape}");
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it("reports a room change", async () => {
    const props = renderPanel();
    await userEvent.selectOptions(screen.getByLabelText("Room"), "B");
    expect(props.onTargetChange).toHaveBeenCalledWith({ roomId: "B", start: 0 });
  });

  it("reports a start time change", async () => {
    const props = renderPanel();
    await userEvent.selectOptions(screen.getByLabelText("Start time"), "3");
    expect(props.onTargetChange).toHaveBeenCalledWith({ roomId: "A", start: 3 });
  });
});