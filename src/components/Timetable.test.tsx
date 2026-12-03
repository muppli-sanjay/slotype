import { DndContext } from "@dnd-kit/core";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { testLevel } from "../game/fixtures";
import type { Placement } from "../game";
import { Timetable } from "./Timetable";

function renderTimetable(placements: Placement[] = []) {
  return render(
    <DndContext>
      <Timetable level={testLevel} placements={placements} />
    </DndContext>,
  );
}

describe("Timetable", () => {
  it("renders a header for every room", () => {
    renderTimetable();
    expect(screen.getByText("Hall")).toBeInTheDocument();
    expect(screen.getByText("Lab")).toBeInTheDocument();
  });

  it("renders a label for every time slot", () => {
    renderTimetable();
    expect(screen.getByText("09:00")).toBeInTheDocument();
    expect(screen.getByText("16:00")).toBeInTheDocument();
  });

  it("renders placed bookings", () => {
    renderTimetable([{ bookingId: "b1", roomId: "A", start: 0 }]);
    expect(screen.getByText("Quiz club")).toBeInTheDocument();
  });

  it("marks blocked slots as maintenance", () => {
    renderTimetable();
    // Hall has two blocked slots (6 and 7).
    expect(screen.getAllByLabelText(/maintenance/i)).toHaveLength(2);
  });
  it("gives each placed card a spoken label that says where it is", () => {
    renderTimetable([{ bookingId: "b1", roomId: "A", start: 0 }]);
    expect(
      screen.getByRole("button", { name: /Quiz club.*Placed in Hall at 09:00/ }),
    ).toBeInTheDocument();
  });
});