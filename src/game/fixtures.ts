import type { Level } from "./types";

/**
 * 8 slots. Room A: capacity 30, slots 6-7 blocked. Room B: capacity 10.
 * Priority cards must finish by slot 4. b4 is optional.
 */
export const testLevel: Level = {
  id: 0,
  slotCount: 8,
  priorityCutoff: 4,
  rooms: [
    { id: "A", name: "Hall", capacity: 30, blocked: [{ start: 6, end: 8 }] },
    { id: "B", name: "Lab", capacity: 10, blocked: [] },
  ],
  bookings: [
    { id: "b1", title: "Quiz club", duration: 2, seats: 20 },
    { id: "b2", title: "Band practice", duration: 3, seats: 10 },
    { id: "b3", title: "Principal needs the hall", duration: 2, seats: 25, priority: true },
    { id: "b4", title: "Chess meetup", duration: 1, seats: 5, optional: true },
  ],
};