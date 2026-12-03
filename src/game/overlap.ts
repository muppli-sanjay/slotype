import type { Slot } from "./types";

/** Two slots conflict if a.start < b.end && b.start < a.end. */
export function slotsOverlap(a: Slot, b: Slot): boolean {
  return a.start < b.end && b.start < a.end;
}

/** True if `candidate` overlaps any slot in `existing`. */
export function hasOverlap(candidate: Slot, existing: readonly Slot[]): boolean {
  return existing.some((slot) => slotsOverlap(candidate, slot));
}