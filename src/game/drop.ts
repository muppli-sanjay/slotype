import { canPlace, type PlacementResult } from "./placement";
import type { Level, Placement } from "./types";

/** Everything the UI needs to draw the green/red drop preview. */
export type DropPreview = {
  roomId: string;
  start: number;
  duration: number;
  result: PlacementResult;
};

/** Validates a hovered drop spot. Returns null if the booking doesn't exist. */
export function previewDrop(
  level: Level,
  placements: readonly Placement[],
  bookingId: string,
  roomId: string,
  start: number,
): DropPreview | null {
  const booking = level.bookings.find((b) => b.id === bookingId);
  if (!booking) return null;

  return {
    roomId,
    start,
    duration: booking.duration,
    result: canPlace(level, placements, booking, roomId, start),
  };
}