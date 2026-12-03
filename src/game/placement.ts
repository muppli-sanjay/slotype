import { hasOverlap } from "./overlap";
import type { Booking, Level, Placement, Slot } from "./types";

export type PlacementError =
  | "unknown-room"
  | "out-of-bounds"
  | "over-capacity"
  | "blocked"
  | "overlap"
  | "priority-cutoff";

export type PlacementResult =
  | { valid: true }
  | { valid: false; reason: PlacementError };

/** Short, player-facing text for the red drop preview. */
export const PLACEMENT_MESSAGES: Record<PlacementError, string> = {
  "unknown-room": "That room doesn't exist.",
  "out-of-bounds": "Doesn't fit inside the timetable.",
  "over-capacity": "Too many people for this room.",
  blocked: "Room is under maintenance then.",
  overlap: "Clashes with another booking.",
  "priority-cutoff": "Priority bookings must finish earlier.",
};

const fail = (reason: PlacementError): PlacementResult => ({ valid: false, reason });

/** The time range a booking would occupy if it starts at `start`. */
export function bookingSlot(booking: Booking, start: number): Slot {
  return { start, end: start + booking.duration };
}

/**
 * Checks whether `booking` may start at `start` in `roomId`.
 * Pure: it reads the level and current placements and returns a verdict.
 * A booking's own existing placement is ignored, so moving a card works.
 */
export function canPlace(
  level: Level,
  placements: readonly Placement[],
  booking: Booking,
  roomId: string,
  start: number,
): PlacementResult {
  const room = level.rooms.find((r) => r.id === roomId);
  if (!room) return fail("unknown-room");

  const slot = bookingSlot(booking, start);
  if (!Number.isInteger(start) || slot.start < 0 || slot.end > level.slotCount) {
    return fail("out-of-bounds");
  }

  if (booking.seats > room.capacity) return fail("over-capacity");

  if (hasOverlap(slot, room.blocked)) return fail("blocked");

  // Collect the time ranges already used in this room by *other* bookings.
  const bookingsById = new Map(level.bookings.map((b) => [b.id, b]));
  const occupied: Slot[] = [];
  for (const p of placements) {
    if (p.roomId !== room.id || p.bookingId === booking.id) continue;
    const other = bookingsById.get(p.bookingId);
    if (other) occupied.push(bookingSlot(other, p.start));
  }
  if (hasOverlap(slot, occupied)) return fail("overlap");

  if (
    booking.priority &&
    level.priorityCutoff !== undefined &&
    slot.end > level.priorityCutoff
  ) {
    return fail("priority-cutoff");
  }

  return { valid: true };
}