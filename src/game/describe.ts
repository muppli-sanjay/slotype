import { slotLabel } from "./time";
import type { Booking } from "./types";

/** A full spoken description of a card, for screen readers. */
export function describeBooking(
  booking: Booking,
  placed?: { roomName: string; start: number },
): string {
  const hours = booking.duration === 1 ? "1 hour" : `${booking.duration} hours`;
  const priority = booking.priority ? ", priority" : "";
  const where = placed
    ? `Placed in ${placed.roomName} at ${slotLabel(placed.start)}.`
    : "Not placed yet.";
  return `${booking.title}, ${hours}, ${booking.seats} seats${priority}. ${where}`;
}