import type { Level } from "../game";

/**
 * 6 slots (09:00 to 14:00). Priority cards must finish by slot 3 (12:00).
 * Hall: capacity 40, slot 4 under maintenance. Lab: capacity 15.
 * Solvable: see sandbox.test.ts for one solution.
 */
export const sandboxLevel: Level = {
  id: 99,
  slotCount: 6,
  priorityCutoff: 3,
  moveLimit: 6,
  rooms: [
    { id: "hall", name: "Main Hall", capacity: 40, blocked: [{ start: 4, end: 5 }] },
    { id: "lab", name: "Computer Lab", capacity: 15, blocked: [] },
  ],
  bookings: [
    { id: "s1", title: "Principal needs the hall, no exceptions", duration: 2, seats: 35, priority: true },
    { id: "s2", title: "Robotics demo (sparks expected)", duration: 2, seats: 12 },
    { id: "s3", title: "Dance club, again", duration: 1, seats: 30 },
    { id: "s4", title: "Quiet study group (not quiet)", duration: 3, seats: 8 },
    { id: "s5", title: "Tea break (non-negotiable)", duration: 1, seats: 10 },
  ],
};