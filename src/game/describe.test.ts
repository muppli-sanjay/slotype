import { describe, expect, it } from "vitest";
import { describeBooking } from "./describe";

describe("describeBooking", () => {
  it("describes an unplaced card", () => {
    expect(describeBooking({ id: "b1", title: "Quiz club", duration: 2, seats: 20 })).toBe(
      "Quiz club, 2 hours, 20 seats. Not placed yet.",
    );
  });

  it("uses the singular for one hour and mentions priority", () => {
    const text = describeBooking({
      id: "b2",
      title: "Principal needs the hall",
      duration: 1,
      seats: 30,
      priority: true,
    });
    expect(text).toBe("Principal needs the hall, 1 hour, 30 seats, priority. Not placed yet.");
  });

  it("says where a placed card is", () => {
    const text = describeBooking(
      { id: "b1", title: "Quiz club", duration: 2, seats: 20 },
      { roomName: "Main Hall", start: 3 },
    );
    expect(text).toBe("Quiz club, 2 hours, 20 seats. Placed in Main Hall at 12:00.");
  });
});