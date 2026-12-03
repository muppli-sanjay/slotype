import type { Placement } from "./types";

/**
 * Returns a NEW list with the booking placed at the given spot.
 * If the booking was already placed, its old placement is replaced (a move).
 */
export function placeBooking(
  placements: readonly Placement[],
  bookingId: string,
  roomId: string,
  start: number,
): Placement[] {
  return [...placements.filter((p) => p.bookingId !== bookingId), { bookingId, roomId, start }];
}

/** Returns a NEW list without the given booking. */
export function removeBooking(placements: readonly Placement[], bookingId: string): Placement[] {
  return placements.filter((p) => p.bookingId !== bookingId);
}